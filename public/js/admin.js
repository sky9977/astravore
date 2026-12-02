/* Swipit admin page: stats + offers manager. Access is enforced by the API
   (admins table + database policies); this page only renders what it is allowed to see. */
(function () {
  "use strict";
  const app = document.getElementById("app");
  const h = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = (n) => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");
  const api = async (path, opts = {}) => {
    const r = await fetch("/api" + path, {
      method: opts.method || "GET", credentials: "same-origin",
      headers: opts.body ? { "Content-Type": "application/json" } : {},
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || "Something went wrong."); e.status = r.status; throw e; }
    return j;
  };
  let offers = [], editing = null;

  const gate = (title, text) => {
    app.innerHTML = `<div class="center"><h2>${h(title)}</h2><p class="mut">${h(text)}</p><p><a class="btn" href="/#home">Go to Swipit</a></p></div>`;
  };

  async function start() {
    let me;
    try { me = await api("/me"); } catch (e) { return gate("Please log in", "Log in on swipit.in with your admin account, then open this page again."); }
    if (!me.user.isAdmin) return gate("Admins only", "This account doesn't have admin access.");
    app.innerHTML = `<p class="mut">Signed in as ${h(me.user.email)}</p>
      <h2>Overview</h2><div class="tiles" id="tiles"><div class="tile mut">Loading…</div></div>
      <h2>Top cards</h2><div class="panel" id="top"></div>
      <div class="row sp"><h2>Offers</h2><button class="pri" id="new">+ Add offer</button></div>
      <div class="panel" id="form" hidden></div>
      <div class="panel" style="margin-top:12px"><table><thead><tr><th>Merchant</th><th>Offer</th><th>Discount</th><th>Who</th><th>Status</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>`;
    document.getElementById("new").onclick = () => openForm(null);
    loadStats();
    loadOffers();
  }

  async function loadStats() {
    try {
      const { stats: s } = await api("/admin/stats");
      const t = [["Users", s.users], ["New this week", s.newUsers7d], ["Cards added", s.cards], ["Users with cards", s.usersWithCards],
        ["Payments logged", s.transactions], ["Total saved", inr(s.totalSaved)], ["AI messages today", s.aiMessagesToday],
        ["Reminder subscribers", s.pushSubscribers], ["Active offers", s.activeOffers]];
      document.getElementById("tiles").innerHTML = t.map(([l, n]) => `<div class="tile"><div class="mut">${h(l)}</div><div class="n">${h(n)}</div></div>`).join("");
      document.getElementById("top").innerHTML = (s.topCards || []).length
        ? `<table><thead><tr><th>Card</th><th>Users holding it</th></tr></thead><tbody>${s.topCards.map((c) => `<tr><td>${h(c.catalog_id)}</td><td>${h(c.holders)}</td></tr>`).join("")}</tbody></table>`
        : `<p class="mut">No cards added yet.</p>`;
    } catch (e) { document.getElementById("tiles").innerHTML = `<div class="tile">${h(e.message)}</div>`; }
  }

  async function loadOffers() {
    try { offers = (await api("/admin/offers")).offers; } catch (e) { document.getElementById("rows").innerHTML = `<tr><td colspan="6">${h(e.message)}</td></tr>`; return; }
    const disc = (o) => o.flat != null ? inr(o.flat) + " off" : `${o.pct}%${o.max != null ? " up to " + inr(o.max) : ""}`;
    document.getElementById("rows").innerHTML = offers.map((o) => `<tr class="${o.active ? "" : "off"}">
      <td><b>${h(o.merchant)}</b></td>
      <td>${h(o.title)}${o.code ? `<div class="mut">Code ${h(o.code)}</div>` : ""}</td>
      <td>${h(disc(o))}${o.minSpend ? `<div class="mut">min ${h(inr(o.minSpend))}</div>` : ""}</td>
      <td>${h(o.issuer || (o.network ? o.network.toUpperCase() + " cards" : "All cards"))}</td>
      <td><span class="pill">${o.active ? "Live" : "Off"}</span>${o.validUntil ? `<div class="mut">until ${h(o.validUntil)}</div>` : ""}</td>
      <td class="row"><button data-edit="${h(o.id)}">Edit</button><button data-toggle="${h(o.id)}">${o.active ? "Turn off" : "Turn on"}</button><button class="danger" data-del="${h(o.id)}">Delete</button></td>
    </tr>`).join("") || `<tr><td colspan="6" class="mut">No offers yet.</td></tr>`;
    document.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openForm(offers.find((o) => o.id === b.dataset.edit))));
    document.querySelectorAll("[data-toggle]").forEach((b) => (b.onclick = () => toggle(offers.find((o) => o.id === b.dataset.toggle), b)));
    document.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => remove(offers.find((o) => o.id === b.dataset.del), b)));
  }

  const body = (o) => ({ merchant: o.merchant, title: o.title, code: o.code || "", issuer: o.issuer || "", network: o.network || "",
    pct: o.pct ?? "", flat: o.flat ?? "", max: o.max ?? "", minSpend: o.minSpend ?? 0, validUntil: o.validUntil || "", active: o.active });

  async function toggle(o, btn) {
    btn.disabled = true;
    try { await api("/admin/offers/" + encodeURIComponent(o.id), { method: "PUT", body: Object.assign(body(o), { active: !o.active }) }); await loadOffers(); loadStats(); }
    catch (e) { alert(e.message); btn.disabled = false; }
  }

  async function remove(o, btn) {
    if (!confirm(`Delete the offer "${o.title}" for ${o.merchant}? This can't be undone.`)) return;
    btn.disabled = true;
    try { await api("/admin/offers/" + encodeURIComponent(o.id), { method: "DELETE" }); await loadOffers(); loadStats(); }
    catch (e) { alert(e.message); btn.disabled = false; }
  }

  function openForm(o) {
    editing = o;
    const f = document.getElementById("form"), v = (k) => h(o && o[k] != null ? o[k] : "");
    f.hidden = false;
    f.innerHTML = `<form id="of"><h3 style="margin-top:0">${o ? "Edit offer" : "New offer"}</h3><div class="grid">
      <div><label for="f-merchant">Merchant *</label><input id="f-merchant" required maxlength="60" value="${v("merchant")}" placeholder="Amazon"></div>
      <div style="grid-column:span 2"><label for="f-title">Title *</label><input id="f-title" required maxlength="120" value="${v("title")}" placeholder="10% off with HDFC cards"></div>
      <div><label for="f-code">Coupon code</label><input id="f-code" maxlength="30" value="${v("code")}"></div>
      <div><label for="f-pct">Discount %</label><input id="f-pct" inputmode="decimal" value="${v("pct")}" placeholder="10"></div>
      <div><label for="f-flat">or flat ₹ off</label><input id="f-flat" inputmode="numeric" value="${v("flat")}" placeholder="500"></div>
      <div><label for="f-max">Max discount ₹</label><input id="f-max" inputmode="numeric" value="${v("max")}"></div>
      <div><label for="f-min">Minimum spend ₹</label><input id="f-min" inputmode="numeric" value="${v("minSpend")}"></div>
      <div><label for="f-issuer">Only for bank</label><input id="f-issuer" maxlength="60" value="${v("issuer")}" placeholder="e.g. HDFC Bank (blank = all)"></div>
      <div><label for="f-network">Only for network</label><select id="f-network"><option value="">Any</option>${["visa", "mc", "amex", "rupay"].map((n) => `<option value="${n}" ${o && o.network === n ? "selected" : ""}>${n.toUpperCase()}</option>`).join("")}</select></div>
      <div><label for="f-until">Valid until</label><input id="f-until" type="date" value="${v("validUntil")}"></div>
      </div><p class="mut" style="font-size:13px">Bank names must match the card catalog exactly: HDFC Bank, SBI Card, ICICI Bank, Axis Bank, American Express, IDFC FIRST Bank.</p>
      <div class="row"><button class="pri" type="submit">${o ? "Save changes" : "Add offer"}</button><button type="button" id="f-cancel">Cancel</button></div>
      <div class="msg" id="f-msg" role="alert"></div></form>`;
    f.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("f-merchant").focus();
    document.getElementById("f-cancel").onclick = () => { f.hidden = true; editing = null; };
    document.getElementById("of").onsubmit = async (e) => {
      e.preventDefault();
      const g = (id) => document.getElementById(id).value.trim(), msg = document.getElementById("f-msg"), btn = e.target.querySelector("button[type=submit]");
      const payload = { merchant: g("f-merchant"), title: g("f-title"), code: g("f-code"), pct: g("f-pct"), flat: g("f-flat"), max: g("f-max"),
        minSpend: g("f-min"), issuer: g("f-issuer"), network: g("f-network"), validUntil: g("f-until"), active: editing ? editing.active : true };
      btn.disabled = true; msg.className = "msg"; msg.textContent = "";
      try {
        if (editing) await api("/admin/offers/" + encodeURIComponent(editing.id), { method: "PUT", body: payload });
        else await api("/admin/offers", { method: "POST", body: payload });
        f.hidden = true; editing = null; await loadOffers(); loadStats();
      } catch (err) { msg.className = "msg err"; msg.textContent = err.message; btn.disabled = false; }
    };
  }

  start();
})();
