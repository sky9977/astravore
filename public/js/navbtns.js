/* Swipit · Back / Forward buttons: frosted glass, and they grow like the Mac dock when the cursor comes near.
   Back shows only when there is a page to go back to (never on the opening page);
   Forward shows only after you have gone back. */
(function () {
  "use strict";
  var KEY = "swipit.nb";
  var mem;
  try { mem = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { mem = {}; }
  mem.pages = mem.pages || {};
  if (mem.max == null) mem.max = -1;
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  function page() { return (location.hash || "#landing").slice(1) || "landing"; }

  function stamp() {
    var st = history.state || {};
    var i = st.nb;
    if (i == null) {
      i = (mem.cur == null ? -1 : mem.cur) + 1;   // a new page comes right after the current one
      mem.max = i;                                // and drops any old "forward" pages
      try { history.replaceState(Object.assign({}, st, { nb: i }), ""); } catch (e) {}
    }
    mem.cur = i;
    mem.pages[i] = page();
    save();
  }

  var ARROW = {
    back: "M15 5l-7 7 7 7",
    fwd: "M9 5l7 7-7 7"
  };
  function btn(id, label, d) {
    return '<button type="button" class="nb-b" id="' + id + '" aria-label="' + label + '"><span class="nb-tip">' + label + '</span>' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg></button>';
  }

  var css = document.createElement("style");
  css.textContent =
    "#nbDock{position:fixed;left:22px;bottom:22px;z-index:9000;display:flex;align-items:flex-end;gap:10px;padding:8px;border-radius:24px;" +
    "background:rgba(28,28,34,.34);-webkit-backdrop-filter:blur(24px) saturate(180%);backdrop-filter:blur(24px) saturate(180%);" +
    "border:1px solid rgba(255,255,255,.16);box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.22);" +
    "transition:opacity .35s ease,transform .35s cubic-bezier(.2,.8,.2,1)}" +
    "#nbDock.nb-off{opacity:0;transform:translateY(16px) scale(.9);pointer-events:none}" +
    "html.app #nbDock{top:calc(12px + env(safe-area-inset-top,0px));bottom:auto;left:12px;padding:6px;gap:8px;border-radius:20px}html.app .nb-b{width:38px;height:38px;border-radius:13px}html.app .nb-tip{display:none}" +
    ".nb-b{position:relative;width:44px;height:44px;border-radius:15px;display:grid;place-items:center;cursor:pointer;color:#fff;padding:0;" +
    "background:linear-gradient(160deg,rgba(255,255,255,.26),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.22);" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 4px 14px rgba(0,0,0,.25);transform-origin:50% 100%;" +
    "transition:width .16s cubic-bezier(.2,.8,.2,1),height .16s cubic-bezier(.2,.8,.2,1),border-radius .16s,opacity .3s}" +
    ".nb-b[hidden]{display:none}.nb-b svg{width:46%;height:46%}" +
    ".nb-b:focus-visible{outline:2px solid #fff;outline-offset:3px}" +
    ".nb-b:active{filter:brightness(1.3)}" +
    ".nb-tip{position:absolute;bottom:calc(100% + 12px);left:50%;transform:translateX(-50%) translateY(4px);white-space:nowrap;font:600 12px system-ui;" +
    "padding:5px 10px;border-radius:9px;color:#fff;background:rgba(30,30,36,.72);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);" +
    "border:1px solid rgba(255,255,255,.16);opacity:0;pointer-events:none;transition:opacity .15s,transform .15s}" +
    ".nb-b:hover .nb-tip,.nb-b:focus-visible .nb-tip{opacity:1;transform:translateX(-50%) translateY(0)}" +
    "@media (prefers-reduced-motion:reduce){.nb-b{transition:none}}";
  document.head.appendChild(css);

  var dock = document.createElement("nav");
  dock.id = "nbDock";
  dock.setAttribute("aria-label", "Page history");
  dock.className = "nb-off";
  dock.innerHTML = btn("nbBack", "Back", ARROW.back) + btn("nbFwd", "Forward", ARROW.fwd);
  document.body.appendChild(dock);
  var bBack = dock.querySelector("#nbBack"), bFwd = dock.querySelector("#nbFwd");
  bBack.onclick = function () { history.back(); };
  bFwd.onclick = function () { history.forward(); };

  function update() {
    var i = mem.cur, pg = page();
    var prev = mem.pages[i - 1];
    var canBack = i > 0 && prev != null && pg !== "landing" && prev !== "landing";
    var canFwd = i < mem.max && mem.pages[i + 1] != null;
    bBack.hidden = !canBack;
    bFwd.hidden = !canFwd;
    dock.classList.toggle("nb-off", !canBack && !canFwd);
  }

  /* Mac-dock style magnification: each button grows by how close the cursor is */
  var reduce = matchMedia("(prefers-reduced-motion:reduce)");
  function magnify(x) {
    var base = document.documentElement.classList.contains("app") ? 38 : 44;
    [bBack, bFwd].forEach(function (b) {
      if (b.hidden) return;
      var r = b.getBoundingClientRect(), c = r.left + r.width / 2;
      var t = x == null ? 0 : Math.max(0, 1 - Math.abs(x - c) / 110);
      var s = 1 + 0.45 * t * t * (3 - 2 * t);
      // grow the button itself (not just its picture), so the other button slides aside instead of being covered
      b.style.width = b.style.height = Math.round(base * s) + "px";
      b.style.borderRadius = Math.round(15 * s) + "px";
    });
  }
  dock.addEventListener("mousemove", function (e) { if (!reduce.matches) magnify(e.clientX); });
  dock.addEventListener("mouseleave", function () { magnify(null); });

  stamp(); update();
  addEventListener("hashchange", function () { setTimeout(function () { stamp(); update(); magnify(null); }, 0); });
  addEventListener("popstate", function () { setTimeout(function () { stamp(); update(); }, 0); });
})();
