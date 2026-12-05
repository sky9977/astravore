/* Swipit · payment sheet. Every "Pay" button opens this: pick a linked card, another
   credit/debit card, UPI or net banking, then confirm. Prototype: no money moves. */
(function () {
  "use strict";
  var BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda", "Yes Bank", "IDFC FIRST Bank", "IndusInd Bank"];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var money = function (n) { return typeof inr === "function" ? inr(n) : "₹" + Math.round(n).toLocaleString("en-IN"); };
  var cardsList = function () { try { return (typeof CARDS !== "undefined" && CARDS) || []; } catch (e) { return []; } };
  var cbOf = function (c, cat, amt) { var r = (c.r && (c.r[cat] != null ? c.r[cat] : c.r.shop)) || 0; return Math.round(amt * r / 100); };
  var abbr = function (b) { b = String(b || "").toUpperCase(); return /AMERICAN/.test(b) ? "AMEX" : b.split(" ")[0].slice(0, 5); };
  var last4 = function (c) { var d = String(c.num || "").replace(/\D/g, ""); return d.slice(-4) || "••••"; };

  var css = document.createElement("style");
  css.id = "ps-css";
  css.textContent =
    ".ps-bg{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;animation:psF .2s ease}" +
    "@media(min-width:700px){.ps-bg{align-items:center}}" +
    ".ps{width:min(480px,100%);max-height:92vh;overflow:auto;background:rgba(18,18,24,.92);-webkit-backdrop-filter:blur(30px) saturate(160%);backdrop-filter:blur(30px) saturate(160%);border:1px solid rgba(255,255,255,.14);border-radius:24px 24px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));color:#f5f5f7;animation:psU .32s cubic-bezier(.2,.8,.2,1);box-shadow:0 -20px 60px rgba(0,0,0,.5)}" +
    "@media(min-width:700px){.ps{border-radius:24px}}" +
    ".ps-grab{width:38px;height:4px;border-radius:9px;background:rgba(255,255,255,.25);margin:0 auto 12px}" +
    ".ps-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.ps-top h3{margin:0;font:700 18px Sora,system-ui}.ps-top .mut{font-size:13px}" +
    ".ps-amt{font:700 30px Sora,system-ui;letter-spacing:-.02em;white-space:nowrap}" +
    ".ps-x{background:none;border:0;color:rgba(235,235,245,.6);font-size:22px;cursor:pointer;padding:0 4px;line-height:1}" +
    ".ps-h{font:600 12px system-ui;letter-spacing:.06em;text-transform:uppercase;color:rgba(235,235,245,.55);margin:16px 0 8px}" +
    ".ps-o{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px;margin-bottom:8px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font:inherit;cursor:pointer;transition:border-color .2s,background .2s}" +
    ".ps-o:hover{background:rgba(255,255,255,.07)}.ps-o[aria-checked=true]{border-color:#fff;background:rgba(255,255,255,.1)}" +
    ".ps-o:focus-visible,.ps-go:focus-visible,.ps-x:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
    ".ps-ic{width:40px;height:28px;flex:none;border-radius:6px;display:grid;place-items:center;background:linear-gradient(135deg,#2a2a36,#15151c);border:1px solid rgba(255,255,255,.16);font:700 10px system-ui;letter-spacing:.04em}" +
    ".ps-ic svg{width:18px;height:18px}" +
    ".ps-t{flex:1;min-width:0}.ps-t b{display:block;font:600 14px system-ui}.ps-t span{font-size:12px;color:rgba(235,235,245,.62)}" +
    ".ps-t .ps-best{color:#000;font-size:10px}.ps-cb{font:600 12px system-ui;color:#3ddc97;white-space:nowrap}.ps-best{font:700 10px system-ui;background:#fff;color:#000;border-radius:99px;padding:2px 7px;margin-left:6px;vertical-align:1px}" +
    ".ps-r{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.35);flex:none}.ps-o[aria-checked=true] .ps-r{border:5px solid #fff}" +
    ".ps-more{padding:2px 2px 10px}.ps-more label{display:block;font-size:12px;color:rgba(235,235,245,.62);margin:8px 0 4px}" +
    ".ps-more input,.ps-more select{width:100%;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.35);color:#fff;font:16px system-ui;box-sizing:border-box}" +
    ".ps-more input:disabled{opacity:.55}.ps-err{color:#ff8a80;font-size:12px;min-height:16px;margin-top:4px}" +
    ".ps-note{font-size:12px;color:rgba(235,235,245,.55);margin:6px 0 0;line-height:1.4}" +
    ".ps-chips{display:flex;flex-wrap:wrap;gap:6px}.ps-chips button{border-radius:99px;border:1px solid rgba(255,255,255,.18);background:transparent;color:#fff;padding:7px 12px;font:600 12px system-ui;cursor:pointer}.ps-chips button.on{background:#fff;color:#000}" +
    ".ps-go{width:100%;margin-top:14px;padding:14px;border-radius:99px;border:0;background:#fff;color:#000;font:700 15px system-ui;cursor:pointer}.ps-go:disabled{opacity:.4;cursor:not-allowed}" +
    ".ps-safe{display:flex;align-items:center;justify-content:center;gap:6px;font-size:11.5px;color:rgba(235,235,245,.5);margin-top:10px;text-align:center}" +
    ".ps-spin{width:42px;height:42px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:#fff;margin:26px auto 12px;animation:psS 1s linear infinite}" +
    "@keyframes psF{from{opacity:0}}@keyframes psU{from{transform:translateY(40px);opacity:0}}@keyframes psS{to{transform:rotate(360deg)}}" +
    "@media(prefers-reduced-motion:reduce){.ps-bg,.ps{animation:none}.ps-spin{animation-duration:3s}}";
  document.head.appendChild(css);

  var IC = {
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 6h18v12H3zM3 10h18M7 15h4"/></svg>',
    upi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>',
    lock: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 11h14v10H5zM8 11V8a4 4 0 018 0v3"/></svg>'
  };

  /* opts: {amt, cat, name}  ·  done(method) where method = {kind, label, cb, card?} */
  window.paySheet = function (opts, done) {
    var amt = +opts.amt || 0, cat = opts.cat || "shop", prev = document.activeElement;
    var cards = cardsList().map(function (c) { return { c: c, cb: cbOf(c, cat, amt) }; }).sort(function (a, b) { return b.cb - a.cb; });
    var sel = cards.length ? "card:0" : "upi", upiMode = "app", bank = "";
    var bg = document.createElement("div");
    bg.className = "ps-bg";
    bg.innerHTML = '<div class="ps" role="dialog" aria-modal="true" aria-labelledby="psH"></div>';
    var box = bg.firstChild;
    document.body.appendChild(bg);

    function close() { bg.remove(); document.removeEventListener("keydown", onKey); if (prev && prev.focus) try { prev.focus(); } catch (e) {} }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });

    function opt(id, icon, title, sub, right) {
      return '<button type="button" class="ps-o" role="radio" aria-checked="' + (sel === id) + '" data-sel="' + id + '"><span class="ps-ic">' + icon + '</span><span class="ps-t"><b>' + title + '</b><span>' + sub + '</span></span>' + (right || "") + '<span class="ps-r" aria-hidden="true"></span></button>';
    }
    function extra(id) {
      if (sel !== id) return "";
      if (id === "other") return '<div class="ps-more"><label>Card number</label><input disabled placeholder="Demo: card entry is turned off" autocomplete="off"><div class="ps-note">This is a prototype, so real card numbers aren’t accepted. Continuing uses a demo card.</div></div>';
      if (id === "upi") return '<div class="ps-more"><div class="ps-chips" role="radiogroup" aria-label="UPI method"><button type="button" data-upi="app" class="' + (upiMode === "app" ? "on" : "") + '">Any UPI app</button><button type="button" data-upi="id" class="' + (upiMode === "id" ? "on" : "") + '">Enter UPI ID</button></div>' +
        (upiMode === "id" ? '<label for="psVpa">Your UPI ID</label><input id="psVpa" placeholder="name@bank" autocomplete="off" inputmode="email" maxlength="60"><div class="ps-err" id="psErr"></div>' : '<div class="ps-note">You’ll approve the payment with your UPI PIN.</div>') + '</div>';
      if (id === "nb") return '<div class="ps-more"><label for="psBank">Choose your bank</label><select id="psBank"><option value="">Select a bank</option>' + BANKS.map(function (b) { return '<option' + (b === bank ? " selected" : "") + '>' + esc(b) + '</option>'; }).join("") + '</select><div class="ps-err" id="psErr"></div></div>';
      return "";
    }
    function method() {
      if (sel.indexOf("card:") === 0) { var x = cards[+sel.slice(5)]; return { kind: "card", card: x.c, cb: x.cb, label: x.c.brand + " " + x.c.tier + " •• " + last4(x.c) }; }
      if (sel === "other") return { kind: "other", cb: 0, label: "debit/credit card" };
      if (sel === "upi") return { kind: "upi", cb: 0, label: "UPI" };
      return { kind: "nb", cb: 0, label: (bank || "your bank") + " net banking" };
    }
    function render() {
      var best = cards[0];
      box.innerHTML = '<div class="ps-grab" aria-hidden="true"></div><div class="ps-top"><div><h3 id="psH">Choose how to pay</h3><span class="mut">' + esc(opts.name || "Payment") + '</span></div><div style="display:flex;gap:8px;align-items:flex-start"><span class="ps-amt">' + money(amt) + '</span><button type="button" class="ps-x" aria-label="Close">×</button></div></div>' +
        (cards.length ? '<div class="ps-h">Your linked cards</div>' + cards.map(function (x, i) {
          return opt("card:" + i, '<span style="font-size:9px">' + esc(abbr(x.c.brand)) + '</span>', esc(x.c.brand + " " + x.c.tier) + (i === 0 && best.cb > 0 ? '<span class="ps-best">Best</span>' : ""), "•• " + last4(x.c), x.cb > 0 ? '<span class="ps-cb">+' + money(x.cb) + ' back</span>' : "") + extra("card:" + i);
        }).join("") : "") +
        '<div class="ps-h">Other ways to pay</div>' +
        opt("other", IC.card, "Another credit or debit card", "Visa, Mastercard, RuPay, Amex") + extra("other") +
        opt("upi", IC.upi, "UPI", "Any UPI app or UPI ID") + extra("upi") +
        opt("nb", IC.bank, "Net banking", "All major Indian banks") + extra("nb") +
        '<button type="button" class="ps-go" id="psGo">Pay ' + money(amt) + '</button>' +
        '<div class="ps-safe">' + IC.lock + ' Prototype checkout: no real money is moved.</div>';
      box.querySelector(".ps-x").onclick = close;
      box.querySelectorAll("[data-sel]").forEach(function (b) { b.onclick = function () { sel = b.dataset.sel; render(); var n = box.querySelector('[data-sel="' + sel + '"]'); n && n.focus(); }; });
      box.querySelectorAll("[data-upi]").forEach(function (b) { b.onclick = function () { upiMode = b.dataset.upi; render(); var i = box.querySelector("#psVpa"); i && i.focus(); }; });
      var bs = box.querySelector("#psBank"); if (bs) bs.onchange = function () { bank = bs.value; var e = box.querySelector("#psErr"); if (e) e.textContent = ""; };
      box.querySelector("#psGo").onclick = submit;
    }
    function err(t) { var e = box.querySelector("#psErr"); if (e) e.textContent = t; }
    function finish() { var m = method(); close(); done(m); }
    function submit() {
      if (sel === "upi" && upiMode === "id") {
        var v = (box.querySelector("#psVpa").value || "").trim();
        if (!/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,64}$/.test(v)) return err("Enter a valid UPI ID, like name@bank");
      }
      if (sel === "nb" && !bank) return err("Choose your bank to continue");
      if (sel === "upi" && typeof pin === "function") { var um = method(); close(); return pin(function () { setTimeout(function () { done(um); }, 300); }); }
      if (sel === "nb") {
        box.innerHTML = '<div class="ps-spin" role="status" aria-label="Connecting"></div><p style="text-align:center;margin:0 0 6px"><b>Connecting to ' + esc(bank) + '</b></p><p class="ps-note" style="text-align:center">On a live checkout you would sign in on your bank’s own page.</p>';
        return setTimeout(finish, 1400);
      }
      finish();
    }
    render();
    var f = box.querySelector('[aria-checked="true"]') || box.querySelector("button"); f && f.focus();
  };
})();
