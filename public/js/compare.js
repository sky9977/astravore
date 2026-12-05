/* Swipit · Compare Your Cards
 * Page: #compare. Data: GET /api/card-db (structured card database).
 * Maths: /js/compare-engine.js (SwipitEngine). Saves your picks and spending on
 * this device only (localStorage); nothing sensitive (no card numbers) is used.
 */
(function () {
  "use strict";
  var E = window.SwipitEngine;
  if (!E || typeof P === "undefined") return;

  var KEY = "swipit-compare-v1";
  var MAX_SEL = 6;
  // Validated categorical palette (dark surface). Colour follows the card, not its rank.
  var SERIES = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23"];
  var CATC = { shopping: "#338ced", dining: "#e76624", travel: "#00a888", grocery: "#d28e05", fuel: "#e24d8b", subs: "#0aac23", other: "#9887ef" };
  var NET = { visa: "Visa", mc: "Mastercard", amex: "American Express", rupay: "RuPay", diners: "Diners Club" };
  var TAGS = { cashback: "Cashback", travel: "Travel", shopping: "Shopping", dining: "Dining", grocery: "Groceries", premium: "Premium", "lifetime-free": "Lifetime free", rewards: "Rewards", entry: "Entry level", "mid-range": "Mid-range", lifestyle: "Lifestyle", manual: "Added by you" };
  var SAMPLE = { shopping: 12000, dining: 5000, travel: 6000, grocery: 8000, fuel: 3000, subs: 1000, other: 10000 };

  var S = {
    status: "idle", error: "", db: [], meta: null, cards: {}, manual: [],
    selected: [], owned: [], color: {}, spend: Object.assign({}, SAMPLE), sample: true,
    opts: { onlineShop: 0.7, onlineDine: 0.5, year: "ongoing" },
    q: "", fIssuer: "", fNet: "", fTag: "", errors: {}, ai: null, me: null, showForm: false
  };

  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var q1 = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var inr = E.inr;
  var name = function (c) { return c ? c.issuer + " " + c.name : ""; };

  /* ---------- persistence (this device only) ---------- */
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ selected: S.selected, owned: S.owned, color: S.color, spend: S.spend, sample: S.sample, opts: S.opts, manual: S.manual })); } catch (e) {}
  }
  function restore() {
    var d; try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { d = null; }
    if (!d) return false;
    if (Array.isArray(d.manual)) d.manual.slice(0, 6).forEach(function (f) { var m = E.manualCard(f); if (!Object.keys(m.errors).length) { S.manual.push(f); S.cards[m.card.id] = m.card; } });
    var ok = function (id) { return typeof id === "string" && S.cards[id]; };
    S.selected = (d.selected || []).filter(ok).slice(0, MAX_SEL);
    S.owned = (d.owned || []).filter(ok);
    if (d.color && typeof d.color === "object") Object.keys(d.color).forEach(function (k) { if (ok(k) && SERIES.indexOf(d.color[k]) >= 0) S.color[k] = d.color[k]; });
    if (d.spend) { var c = E.cleanSpend(d.spend); S.spend = c.spend; }
    S.sample = d.sample !== false;
    if (d.opts) {
      S.opts.onlineShop = Math.min(1, Math.max(0, Number(d.opts.onlineShop) || 0));
      S.opts.onlineDine = Math.min(1, Math.max(0, Number(d.opts.onlineDine) || 0));
      S.opts.year = d.opts.year === "first" ? "first" : "ongoing";
    }
    return true;
  }
  function colorFor(id) {
    if (S.color[id]) return S.color[id];
    var used = S.selected.map(function (x) { return S.color[x]; });
    var c = SERIES.filter(function (x) { return used.indexOf(x) < 0; })[0] || SERIES[0];
    S.color[id] = c; return c;
  }

  /* ---------- data loading ---------- */
  function load() {
    S.status = "loading"; render();
    var req = fetch("/api/card-db", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
    var me = fetch("/api/me", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    var cfg = fetch("/api/config", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    Promise.all([req, me, cfg]).then(function (res) {
      var data = res[0];
      if (!data || !Array.isArray(data.cards) || !data.cards.length) throw new Error("empty");
      S.db = data.cards; S.meta = data.meta; S.me = res[1]; S.ai = res[2] && res[2].ai ? true : false;
      S.cards = {}; S.db.forEach(function (c) { S.cards[c.id] = c; });
      var had = restore();
      var wallet = S.me && Array.isArray(S.me.cards) ? S.me.cards.map(function (c) { return c.catalogId; }).filter(function (id) { return S.cards[id]; }) : [];
      wallet.forEach(function (id) { if (S.owned.indexOf(id) < 0) S.owned.push(id); if (S.selected.indexOf(id) < 0 && S.selected.length < MAX_SEL) S.selected.push(id); });
      if (!had && !S.selected.length) S.selected = ["hdfc-millennia", "sbi-cashback", "axis-atlas"].filter(function (id) { return S.cards[id]; });
      S.selected.forEach(colorFor);
      S.status = "ready"; save(); render();
    }).catch(function (e) {
      S.status = "error"; S.error = navigator.onLine ? "We couldn't load the card database." : "You're offline."; render();
    });
  }

  /* ---------- skeleton of the page ---------- */
  function render() {
    var root = q1("#cmp"); if (!root) return;
    if (S.status === "loading" || S.status === "idle") {
      root.innerHTML = '<div class="cmp-load" role="status" aria-live="polite"><div class="sk"></div><div class="sk"></div><div class="sk"></div><span class="cmp-sr">Loading the card database…</span></div>';
      return;
    }
    if (S.status === "error") {
      root.innerHTML = '<div class="card cmp-empty" role="alert"><h3>' + esc(S.error) + '</h3><p class="mut">Check your connection and try again. Nothing you entered has been lost.</p><button class="btn" id="cmpRetry">Try again</button></div>';
      q1("#cmpRetry").onclick = load; return;
    }
    root.innerHTML =
      banner() + feats() +
      '<section class="card cmp-sec" id="cmpPick" aria-labelledby="cmpPickH"></section>' +
      '<section class="card cmp-sec" id="cmpSim" aria-labelledby="cmpSimH"></section>' +
      '<div id="cmpOut" aria-live="polite"></div>';
    renderPick(); renderSim(); renderOut();
  }

  var FEATS = [
    ["sim", "cmpSim", "Spending simulator", "Enter your spending; every card’s value updates as you type."],
    ["score", "cmpScore", "Score out of 100", "Rewards, fees, fit, benefits and redemption in one number."],
    ["reco", "cmpReco", "Smart recommendations", "The best card for you, for travel and for shopping, with reasons."],
    ["charts", "cmpCharts", "Charts and projections", "Rewards, fees and net savings, month by month."]
  ];
  function feats() {
    return '<div class="cmp-fv" role="list">' + FEATS.map(function (f, i) {
      return '<button type="button" role="listitem" class="cmp-fvt" style="--i:' + i + '" data-jump="' + f[1] + '">' +
        '<video muted loop playsinline' + (matchMedia("(prefers-reduced-motion: reduce)").matches ? "" : " autoplay") + ' preload="metadata" poster="/media/posters/cmpf/' + f[0] + '.jpg" aria-hidden="true" tabindex="-1"><source src="/media/cmpf/' + f[0] + '.mp4" type="video/mp4"></video>' +
        '<span class="cmp-fvx"><b>' + f[2] + '</b><span>' + f[3] + '</span></span></button>';
    }).join("") + '</div>';
  }
  function banner() {
    var m = S.meta || {};
    return '<div class="cmp-banner" role="note"><span class="cmp-pill">' + esc(m.label || "Demonstration data") + '</span><span>' + esc(m.note || "") +
      ' Results are estimates, not guaranteed returns.</span><a href="#cmpMethod" class="cmp-link" data-jump="cmpMethod">How we calculate</a></div>';
  }

  /* ---------- 1. pick cards ---------- */
  function miniCard(c, i) {
    var col = colorFor(c.id), mine = S.owned.indexOf(c.id) >= 0;
    return '<div class="cmp-chip" style="--c:' + col + ';--i:' + (i || 0) + '">' +
      '<div class="cmp-face sk-' + esc(c.manual ? "man" : c.skin) + '"><span class="cmp-iss">' + esc(c.issuer) + '</span><b>' + esc(c.name) + '</b><span class="cmp-net">' + esc(NET[c.network] || c.network) + '</span></div>' +
      '<div class="cmp-chipr"><button class="cmp-own ' + (mine ? "on" : "") + '" data-own="' + esc(c.id) + '" aria-pressed="' + mine + '">' + (mine ? "✓ I have this" : "I have this") + '</button>' +
      '<button class="cmp-mini" data-det="' + esc(c.id) + '">Details</button>' +
      '<button class="cmp-x" data-rm="' + esc(c.id) + '" aria-label="Remove ' + esc(name(c)) + '">×</button></div></div>';
  }
  function renderPick() {
    var el = q1("#cmpPick"); if (!el) return;
    var sel = S.selected.map(function (id) { return S.cards[id]; }).filter(Boolean);
    var issuers = Array.from(new Set(S.db.map(function (c) { return c.issuer; }))).sort();
    var tags = Array.from(new Set([].concat.apply([], S.db.map(function (c) { return c.tags || []; })))).filter(function (t) { return TAGS[t]; });
    el.innerHTML =
      '<div class="cmp-h"><div><h2 id="cmpPickH">Your cards</h2><p class="mut">Pick two or more cards. Mark the ones you already hold with “I have this”.</p></div><span class="cmp-count">' + sel.length + ' / ' + MAX_SEL + '</span></div>' +
      (sel.length ? '<div class="cmp-chips">' + sel.map(miniCard).join("") + '</div>' : '<div class="cmp-empty-in">No cards picked yet. Search below to add some.</div>') +
      '<div class="cmp-search"><label class="cmp-sr" for="cmpQ">Search cards</label><input id="cmpQ" type="search" placeholder="Search by bank, card or network" autocomplete="off" maxlength="60" value="' + esc(S.q) + '">' +
      '<select id="cmpFI" aria-label="Filter by bank"><option value="">All banks</option>' + issuers.map(function (i) { return '<option' + (S.fIssuer === i ? " selected" : "") + '>' + esc(i) + '</option>'; }).join("") + '</select>' +
      '<select id="cmpFN" aria-label="Filter by network"><option value="">All networks</option>' + Object.keys(NET).map(function (n) { return '<option value="' + n + '"' + (S.fNet === n ? " selected" : "") + '>' + NET[n] + '</option>'; }).join("") + '</select>' +
      '<select id="cmpFT" aria-label="Filter by category"><option value="">All categories</option>' + tags.map(function (t) { return '<option value="' + t + '"' + (S.fTag === t ? " selected" : "") + '>' + TAGS[t] + '</option>'; }).join("") + '</select></div>' +
      '<div class="cmp-res" id="cmpRes"></div>' +
      '<button class="cmp-link cmp-addm" id="cmpAddM" aria-expanded="' + S.showForm + '">' + (S.showForm ? "Close" : "+ Add a card that isn't listed") + '</button>' +
      '<div id="cmpForm"' + (S.showForm ? "" : " hidden") + '>' + manualForm() + '</div>';
    renderResults();
    var t; q1("#cmpQ").oninput = function (e) { S.q = e.target.value.slice(0, 60); clearTimeout(t); t = setTimeout(renderResults, 120); };
    q1("#cmpFI").onchange = function (e) { S.fIssuer = e.target.value; renderResults(); };
    q1("#cmpFN").onchange = function (e) { S.fNet = e.target.value; renderResults(); };
    q1("#cmpFT").onchange = function (e) { S.fTag = e.target.value; renderResults(); };
    q1("#cmpAddM").onclick = function () { S.showForm = !S.showForm; renderPick(); if (S.showForm) { var f = q1("#mf_name"); f && f.focus(); } };
    var form = q1("#cmpMF"); if (form) form.onsubmit = addManual;
  }
  function match(c) {
    var words = S.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (S.fIssuer && c.issuer !== S.fIssuer) return false;
    if (S.fNet && c.network !== S.fNet) return false;
    if (S.fTag && (c.tags || []).indexOf(S.fTag) < 0) return false;
    var hay = [c.issuer, c.name, c.network, NET[c.network]].concat(c.tags || []).join(" ").toLowerCase();
    return words.every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function renderResults() {
    var el = q1("#cmpRes"); if (!el) return;
    var list = S.db.filter(match);
    if (!list.length) { el.innerHTML = '<p class="mut cmp-none">No cards match. Try another bank or clear the filters, or add the card yourself below.</p>'; return; }
    el.innerHTML = list.map(function (c) {
      var on = S.selected.indexOf(c.id) >= 0, full = !on && S.selected.length >= MAX_SEL;
      var fee = c.fees.annual ? inr(c.fees.annual) + " a year" : "No annual fee";
      return '<div class="cmp-row"><div class="cmp-dot sk-' + esc(c.skin) + '"></div><div class="cmp-rt"><b>' + esc(name(c)) + '</b><span class="mut">' + esc(NET[c.network] || "") + " · " + esc(fee) + '</span></div>' +
        '<button class="cmp-add ' + (on ? "on" : "") + '" data-add="' + esc(c.id) + '"' + (full ? " disabled" : "") + ' aria-pressed="' + on + '">' + (on ? "Added" : full ? "Max " + MAX_SEL : "Add") + '</button></div>';
    }).join("");
  }
  function manualForm() {
    var f = function (id, label, ph, extra) { var e = S.errors[id]; return '<label class="cmp-f"><span>' + label + '</span><input id="mf_' + id + '" name="' + id + '" ' + (extra || 'inputmode="decimal"') + ' placeholder="' + ph + '"' + (e ? ' aria-invalid="true"' : "") + '>' + (e ? '<em>' + esc(e) + '</em>' : "") + '</label>'; };
    return '<form id="cmpMF" class="cmp-mform" novalidate><p class="mut">Enter what your card gives back as a percentage of spend. Leave a category blank to use the base rate. Caps and exclusions are not included, so results may be optimistic.</p>' +
      '<div class="cmp-fg">' + f("name", "Card name", "e.g. Kotak League", 'type="text" maxlength="40" autocomplete="off"') + f("issuer", "Bank", "e.g. Kotak Mahindra Bank", 'type="text" maxlength="40" autocomplete="off"') +
      '<label class="cmp-f"><span>Network</span><select name="network"><option value="visa">Visa</option><option value="mc">Mastercard</option><option value="rupay">RuPay</option><option value="amex">American Express</option><option value="diners">Diners Club</option></select></label>' +
      '<label class="cmp-f"><span>Reward type</span><select name="type"><option value="cashback">Cashback</option><option value="points">Points (value in %)</option></select></label>' +
      f("base", "Base rate %", "1") + f("join", "Joining fee ₹", "0") + f("fee", "Annual fee ₹", "0") + f("waiver", "Fee waived at annual spend ₹", "optional") +
      f("shopping", "Shopping %", "base") + f("dining", "Dining %", "base") + f("travel", "Travel %", "base") + f("grocery", "Groceries %", "base") +
      f("fuel", "Fuel %", "excluded") + f("subs", "Subscriptions %", "base") + f("forex", "Forex markup %", "3.5") + f("lounges", "Lounge visits a year", "0") +
      '</div><button class="btn" type="submit">Add card</button></form>';
  }
  function addManual(ev) {
    ev.preventDefault();
    var fd = new FormData(ev.target), f = {}; fd.forEach(function (v, k) { f[k] = String(v).trim(); });
    var m = E.manualCard(f);
    if (S.cards[m.card.id] && !S.cards[m.card.id].manual) m.errors.name = "That card is already in our database; search for it above.";
    S.errors = m.errors;
    if (Object.keys(m.errors).length) {
      renderPick(); fd.forEach(function (v, k) { var i = q1('#cmpMF [name="' + k + '"]'); if (i) i.value = v; });
      var bad = q1('#cmpMF [aria-invalid="true"]'); bad && bad.focus(); return;
    }
    S.manual = S.manual.filter(function (x) { return E.manualCard(x).card.id !== m.card.id; }).concat([f]).slice(-6);
    S.cards[m.card.id] = m.card; if (!S.db.some(function (c) { return c.id === m.card.id; })) S.db.push(m.card);
    if (S.selected.indexOf(m.card.id) < 0 && S.selected.length < MAX_SEL) { S.selected.push(m.card.id); colorFor(m.card.id); }
    S.showForm = false; S.errors = {}; save(); renderPick(); renderOut(); toast("Added " + name(m.card));
  }

  /* ---------- 2. spending simulator ---------- */
  function renderSim() {
    var el = q1("#cmpSim"); if (!el) return;
    el.innerHTML =
      '<div class="cmp-h"><div><h2 id="cmpSimH">Your monthly spending</h2><p class="mut">Approximate amounts are fine. Everything below updates as you type.' + (S.sample ? ' <b class="cmp-tag">Sample amounts: change them to yours</b>' : "") + '</p></div>' +
      '<div class="seg cmp-yr" role="group" aria-label="Which year"><button data-yr="ongoing" class="' + (S.opts.year === "ongoing" ? "on" : "") + '">Every year</button><button data-yr="first" class="' + (S.opts.year === "first" ? "on" : "") + '">First year</button></div></div>' +
      '<div class="cmp-spend">' + E.CATS.map(function (c) {
        var v = S.spend[c] || 0, max = c === "travel" || c === "other" || c === "shopping" ? 200000 : 100000;
        return '<div class="cmp-in" style="--c:' + CATC[c] + '"><label for="sp_' + c + '"><i></i>' + E.CAT_LABEL[c] + '</label><div class="cmp-inr"><span>₹</span><input id="sp_' + c + '" data-sp="' + c + '" inputmode="numeric" autocomplete="off" maxlength="9" value="' + (v ? v.toLocaleString("en-IN") : "") + '" placeholder="0" aria-describedby="er_' + c + '"></div>' +
          '<input type="range" min="0" max="' + max + '" step="500" value="' + Math.min(v, max) + '" data-rg="' + c + '" aria-label="' + E.CAT_LABEL[c] + ' slider"><em id="er_' + c + '" class="cmp-err" aria-live="polite"></em></div>';
      }).join("") + '</div>' +
      '<div class="cmp-mix"><label>Share of shopping done online <b id="mxS">' + Math.round(S.opts.onlineShop * 100) + '%</b><input type="range" min="0" max="100" step="5" value="' + Math.round(S.opts.onlineShop * 100) + '" data-mix="onlineShop"></label>' +
      '<label>Share of dining that is food delivery <b id="mxD">' + Math.round(S.opts.onlineDine * 100) + '%</b><input type="range" min="0" max="100" step="5" value="' + Math.round(S.opts.onlineDine * 100) + '" data-mix="onlineDine"></label></div>';
    var t;
    var upd = function () { clearTimeout(t); t = setTimeout(function () { save(); renderOut(); }, 90); };
    qa("[data-sp]", el).forEach(function (inp) {
      inp.oninput = function () {
        var c = inp.dataset.sp, raw = inp.value.replace(/[^\d]/g, "").slice(0, 9), r = E.cleanSpend({ [c]: raw }), err = q1("#er_" + c);
        S.spend[c] = r.spend[c]; S.sample = false; err.textContent = r.errors[c] || ""; inp.setAttribute("aria-invalid", r.errors[c] ? "true" : "false");
        var rg = q1('[data-rg="' + c + '"]'); if (rg) rg.value = Math.min(S.spend[c], +rg.max);
        upd();
      };
      inp.onblur = function () { var v = S.spend[inp.dataset.sp]; inp.value = v ? v.toLocaleString("en-IN") : ""; };
    });
    qa("[data-rg]", el).forEach(function (rg) {
      rg.oninput = function () { var c = rg.dataset.rg; S.spend[c] = +rg.value; S.sample = false; var i = q1("#sp_" + c); i.value = (+rg.value).toLocaleString("en-IN"); q1("#er_" + c).textContent = ""; upd(); };
    });
    qa("[data-mix]", el).forEach(function (rg) {
      rg.oninput = function () { S.opts[rg.dataset.mix] = +rg.value / 100; q1(rg.dataset.mix === "onlineShop" ? "#mxS" : "#mxD").textContent = rg.value + "%"; upd(); };
    });
    qa("[data-yr]", el).forEach(function (b) { b.onclick = function () { S.opts.year = b.dataset.yr; qa("[data-yr]", el).forEach(function (x) { x.classList.toggle("on", x === b); }); save(); renderOut(); }; });
  }

  /* ---------- 3. results ---------- */
  var LAST = null;
  function compute() {
    var all = Object.keys(S.cards).map(function (id) { return E.simulate(S.cards[id], S.spend, S.opts); });
    var R = {}; all.forEach(function (r) { R[r.id] = r; });
    var sel = S.selected.filter(function (id) { return R[id]; });
    var selR = sel.map(function (id) { return R[id]; });
    var scores = {}; sel.forEach(function (id) { scores[id] = E.score(S.cards[id], R[id], { results: selR, spend: S.spend }); });
    var dbAll = all.filter(function (r) { return !S.cards[r.id].manual || sel.indexOf(r.id) >= 0; });
    var ctx = { cards: S.cards, spend: S.spend, selected: sel, owned: S.owned.filter(function (id) { return R[id]; }), all: dbAll, opts: S.opts };
    return { all: dbAll, R: R, sel: sel, selR: selR, scores: scores, recs: E.recommend(ctx), miss: E.missingOut(ctx) };
  }

  function renderOut() {
    var el = q1("#cmpOut"); if (!el) return;
    var total = E.CATS.reduce(function (s, c) { return s + (S.spend[c] || 0); }, 0);
    if (S.selected.length < 1) { el.innerHTML = '<div class="card cmp-empty"><h3>Pick at least two cards</h3><p class="mut">Add cards above to see them side by side.</p></div>'; return; }
    if (!total) { el.innerHTML = '<div class="card cmp-empty"><h3>Enter your monthly spending</h3><p class="mut">Add an amount in at least one category to see estimated rewards.</p></div>'; return; }
    var X = LAST = compute();
    el.innerHTML =
      summary(X) +
      (X.sel.length < 2 ? '<div class="cmp-hint">Add one more card to compare side by side.</div>' : "") +
      '<section class="card cmp-sec"><div class="cmp-h"><h2>Estimated value on your spending</h2><span class="mut">' + (S.opts.year === "first" ? "First year, including joining fee and welcome benefit" : "A typical year, after the first") + '</span></div>' + simTable(X) + '</section>' +
      '<section class="cmp-sec" id="cmpScore"><div class="cmp-h cmp-hpad"><h2>Card performance score</h2><span class="mut">Out of 100. Tap a card to see how it is worked out.</span></div><div class="cmp-scores">' + X.sel.map(function (id) { return scoreCard(id, X); }).join("") + '</div></section>' +
      '<section class="card cmp-sec" id="cmpReco"><div class="cmp-h"><h2>Smart recommendations</h2>' + (S.ai ? '<button class="cmp-link" id="cmpAsk">Ask Swiype to explain</button>' : "") + '</div><div class="cmp-recs">' + X.recs.map(recCard).join("") + '</div><div id="cmpAi"></div></section>' +
      missing(X) +
      '<section class="cmp-sec" id="cmpCharts"><div class="cmp-h cmp-hpad"><h2>Analytics</h2><span class="mut">Hover or tap a bar for exact figures.</span></div><div class="cmp-charts">' + charts(X) + '</div></section>' +
      '<section class="card cmp-sec"><div class="cmp-h"><h2>Side by side</h2><span class="mut">✓ marks the better card in each row.</span></div>' + detailTable(X) + '</section>' +
      method();
    animate(el);
    var ask = q1("#cmpAsk"); if (ask) ask.onclick = askAI;
  }

  function summary(X) {
    var best = X.selR.slice().sort(function (a, b) { return b.net - a.net; })[0];
    var owned = S.owned.filter(function (id) { return X.R[id]; }).map(function (id) { return X.R[id]; }).sort(function (a, b) { return b.net - a.net; })[0];
    var top = X.all.slice().sort(function (a, b) { return b.net - a.net; })[0];
    var save = owned ? Math.max(0, top.net - owned.net) : null;
    var tiles = [
      ["Total annual spending", inr(best.annualSpend), (best.annualSpend / 12).toLocaleString("en-IN", { maximumFractionDigits: 0 }) + " a month"],
      ["Best of your picks", inr(best.net) + "<small> / year</small>", esc(name(S.cards[best.id]))],
      owned ? ["You could save", inr(save) + "<small> / year</small>", save > 0 ? "with " + esc(name(S.cards[top.id])) : "You already hold the best card"]
            : ["Highest value overall", inr(top.net) + "<small> / year</small>", esc(name(S.cards[top.id]))],
      ["Fees on your best pick", inr(best.fee), best.feeWaived ? "Waived at your spend" : best.fee ? "incl. 18% GST" : "No fee"]
    ];
    return '<div class="cmp-stats">' + tiles.map(function (t, i) { return '<div class="cmp-stat" style="--i:' + i + '"><span>' + t[0] + '</span><b>' + t[1] + '</b><em>' + t[2] + '</em></div>'; }).join("") + '</div>';
  }

  function bestIdx(vals, low) {
    var v = vals.filter(function (x) { return x != null && isFinite(x); }); if (v.length < 2) return [];
    var t = low ? Math.min.apply(null, v) : Math.max.apply(null, v);
    if (v.every(function (x) { return x === t; })) return [];
    return vals.map(function (x, i) { return x === t ? i : -1; }).filter(function (i) { return i >= 0; });
  }
  function head(X) {
    return '<thead><tr><th scope="col"><span class="cmp-sr">Item</span></th>' + X.sel.map(function (id) { var c = S.cards[id]; return '<th scope="col"><span class="cmp-sw" style="--c:' + colorFor(id) + '"></span>' + esc(c.issuer) + '<b>' + esc(c.name) + '</b>' + (S.owned.indexOf(id) >= 0 ? '<span class="cmp-mine">Yours</span>' : "") + '</th>'; }).join("") + '</tr></thead>';
  }
  function row(label, cells, nums, low, sub) {
    var b = nums ? bestIdx(nums, low) : [];
    return '<tr><th scope="row">' + label + (sub ? '<small>' + sub + '</small>' : "") + '</th>' + cells.map(function (c, i) { return '<td class="' + (b.indexOf(i) >= 0 ? "best" : "") + '">' + c + (b.indexOf(i) >= 0 ? '<span class="cmp-ck" aria-label="better">✓</span>' : "") + '</td>'; }).join("") + '</tr>';
  }
  function simTable(X) {
    var r = X.selR, owned = S.owned.filter(function (id) { return X.R[id]; }).map(function (id) { return X.R[id]; }).sort(function (a, b) { return b.net - a.net; })[0];
    var base = owned || r.slice().sort(function (a, b) { return a.net - b.net; })[0];
    var m = function (f) { return r.map(f); };
    return '<div class="cmp-tw"><table class="cmp-t">' + head(X) + '<tbody>' +
      row("Total annual spending", m(function (x) { return inr(x.annualSpend); })) +
      row("Estimated cashback", m(function (x) { return x.cashback ? inr(x.cashback) : '<span class="mut">—</span>'; }), m(function (x) { return x.cashback; })) +
      row("Estimated reward value", m(function (x) { return x.rewardValue ? inr(x.rewardValue) : '<span class="mut">—</span>'; }), m(function (x) { return x.rewardValue; }), false, "points at the value shown in details") +
      row("Milestone benefits", m(function (x) { return x.milestones ? inr(x.milestones) : '<span class="mut">None reached</span>'; }), m(function (x) { return x.milestones; })) +
      row("Fuel surcharge saved", m(function (x) { return x.fuelSaved ? inr(x.fuelSaved) : '<span class="mut">—</span>'; }), m(function (x) { return x.fuelSaved; })) +
      (S.opts.year === "first" ? row("Welcome benefit", m(function (x) { return x.welcome ? inr(x.welcome) : '<span class="mut">—</span>'; }), m(function (x) { return x.welcome; })) : "") +
      row(S.opts.year === "first" ? "Joining fee" : "Annual fee", m(function (x) { return x.fee ? inr(x.fee) : (x.feeWaived ? "Waived" : "Free"); }), m(function (x) { return x.fee; }), true, "incl. 18% GST") +
      row("<b>Net annual benefit</b>", m(function (x) { return '<b class="' + (x.net < 0 ? "neg" : "") + '">' + inr(x.net) + '</b>'; }), m(function (x) { return x.net; })) +
      row("Effective reward rate", m(function (x) { return E.pct(x.effectiveRate, 2); }), m(function (x) { return x.effectiveRate; })) +
      row("Potential savings", m(function (x) { var d = x.net - base.net; return x.id === base.id ? '<span class="mut">' + (owned ? "Your best card" : "Lowest here") + '</span>' : (d >= 0 ? "+" : "") + inr(d); }), m(function (x) { return x.net - base.net; }), false, owned ? "vs your best current card" : "vs the lowest card here") +
      '</tbody></table></div>';
  }

  function ring(v, col) {
    var r = 42, c = 2 * Math.PI * r;
    return '<svg class="cmp-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="' + r + '" class="tr"/><circle cx="50" cy="50" r="' + r + '" class="fg" style="stroke:' + col + ';stroke-dasharray:' + c.toFixed(1) + ';stroke-dashoffset:' + c.toFixed(1) + '" data-off="' + (c * (1 - v / 100)).toFixed(1) + '"/></svg>';
  }
  function scoreCard(id, X) {
    var s = X.scores[id], c = S.cards[id], col = colorFor(id);
    return '<details class="card cmp-score" style="--c:' + col + '"><summary><div class="cmp-rg">' + ring(s.total, col) + '<b data-count="' + s.total + '">0</b></div><div><span class="mut">' + esc(c.issuer) + '</span><h3>' + esc(c.name) + '</h3><span class="cmp-net2">Net ' + inr(X.R[id].net) + ' / year</span></div></summary>' +
      '<ul class="cmp-parts">' + s.parts.map(function (p) { return '<li><div class="row sp"><span>' + p.label + '</span><b>' + p.value + ' / ' + p.max + '</b></div><div class="cmp-bar"><i style="--w:' + (p.value / p.max * 100).toFixed(1) + '%;background:' + col + '"></i></div><p class="mut">' + esc(p.why) + '</p></li>'; }).join("") + '</ul></details>';
  }
  function recCard(r) {
    var c = r.card && S.cards[r.card], add = r.card && S.selected.indexOf(r.card) < 0 && S.selected.length < MAX_SEL && !c.manual;
    return '<div class="cmp-rec ' + (r.kind || "") + '"><span class="cmp-q">' + esc(r.q) + '</span><div class="row sp"><h3>' + esc(r.headline) + '</h3>' + (r.amount ? '<b>' + inr(r.amount) + '<small> / yr</small></b>' : "") + '</div>' +
      (c && r.kind === "keep" ? "" : "") + '<ul>' + r.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul>' +
      (add ? '<button class="cmp-link" data-add="' + esc(r.card) + '">+ Add to comparison</button>' : "") + '</div>';
  }
  function missing(X) {
    var owned = S.owned.filter(function (id) { return X.R[id]; });
    var body;
    if (!owned.length) body = '<div class="cmp-empty-in">Mark the cards you hold with “I have this” above and we’ll show where they fall short.</div>';
    else if (!X.miss.length) body = '<div class="cmp-empty-in">Nothing major. Your cards already suit your spending well.</div>';
    else body = '<div class="cmp-miss">' + X.miss.slice(0, 8).map(function (m) {
      var ic = { category: "↗", benefit: "✦", milestone: "◎", cap: "▣", excluded: "⊘", fee: "₹" }[m.type] || "•";
      return '<div class="cmp-mi t-' + m.type + '"><span class="cmp-mic" aria-hidden="true">' + ic + '</span><div><h4>' + esc(m.title) + '</h4><p class="mut">' + esc(m.text) + '</p></div>' + (m.amount ? '<b>' + inr(m.amount) + '<small>/yr</small></b>' : "") + '</div>';
    }).join("") + '</div>';
    return '<section class="card cmp-sec cmp-missing"><div class="cmp-h"><div><h2>You’re missing out</h2><p class="mut">Weak categories, unused benefits, caps you hit and fees you don’t earn back.</p></div></div>' + body + '</section>';
  }

  /* ---------- charts (plain HTML/SVG, animated, with tooltips) ---------- */
  function legend(items) { return '<div class="cmp-leg">' + items.map(function (i) { return '<span><i style="background:' + i[1] + '"></i>' + esc(i[0]) + '</span>'; }).join("") + '</div>'; }
  function bars(rows, opt) {
    opt = opt || {};
    var max = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.parts ? r.parts.reduce(function (s, p) { return s + p.v; }, 0) : r.v); }).concat([1]));
    return '<div class="cmp-bars">' + rows.map(function (r) {
      var tot = r.parts ? r.parts.reduce(function (s, p) { return s + p.v; }, 0) : r.v;
      var segs = r.parts ? r.parts.filter(function (p) { return p.v > 0; }).map(function (p) { return '<i style="--w:' + (p.v / max * 100).toFixed(2) + '%;background:' + p.c + '" data-tip="' + esc(r.label + " · " + p.n + ": " + inr(p.v)) + '"></i>'; }).join("")
        : '<i class="' + (r.v < 0 ? "neg" : "") + '" style="--w:' + (Math.abs(r.v) / max * 100).toFixed(2) + '%;background:' + r.c + '" data-tip="' + esc(r.label + ": " + inr(r.v)) + '"></i>';
      return '<div class="cmp-br"><span class="cmp-bl">' + esc(r.label) + '</span><div class="cmp-bt">' + segs + '</div><b class="' + (tot < 0 ? "neg" : "") + '">' + inr(tot) + '</b></div>';
    }).join("") + '</div>';
  }
  function chart(title, sub, body, wide) { return '<figure class="card cmp-ch' + (wide ? " wide" : "") + '"><figcaption><h3>' + title + '</h3><span class="mut">' + sub + '</span></figcaption>' + body + '</figure>'; }
  function charts(X) {
    var short = function (id) { var c = S.cards[id]; return c.name.length > 16 ? c.name.slice(0, 15) + "…" : c.name; };
    var r = X.selR;
    var out = "";
    out += chart("Annual rewards", "Rewards plus milestones, before fees", bars(r.map(function (x) { return { label: short(x.id), v: x.rewards + x.milestones, c: colorFor(x.id) }; })));
    out += chart("Cashback vs reward value", "What form the value arrives in",
      legend([["Cashback", "#00a888"], ["Points value", "#338ced"], ["Milestones", "#d28e05"], ["Fuel waiver", "#e24d8b"]]) +
      bars(r.map(function (x) { return { label: short(x.id), parts: [{ n: "Cashback", v: x.cashback, c: "#00a888" }, { n: "Points value", v: x.rewardValue, c: "#338ced" }, { n: "Milestones", v: x.milestones, c: "#d28e05" }, { n: "Fuel waiver", v: x.fuelSaved, c: "#e24d8b" }] }; })));
    var cats = E.CATS.filter(function (c) { return S.spend[c] > 0; });
    out += chart("Rewards by category", "Where each card earns on your spend",
      legend(cats.map(function (c) { return [E.CAT_LABEL[c], CATC[c]]; })) +
      bars(r.map(function (x) { return { label: short(x.id), parts: cats.map(function (c) { return { n: E.CAT_LABEL[c], v: x.byCat[c], c: CATC[c] }; }) }; })), true);
    out += chart("Annual fee vs reward value", "Does the card pay for itself?", feeVsValue(r, short));
    out += chart("Net savings", "Value minus fees, per year", bars(r.map(function (x) { return { label: short(x.id), v: x.net, c: colorFor(x.id) }; })));
    out += chart("12-month projection", "Running net benefit, month by month", projection(r, short), true);
    return out;
  }
  function feeVsValue(r, short) {
    var max = Math.max.apply(null, r.map(function (x) { return Math.max(x.value, x.fee); }).concat([1]));
    return legend([["Value", "#00a888"], ["Fee", "#e76624"]]) + '<div class="cmp-bars">' + r.map(function (x) {
      return '<div class="cmp-br two"><span class="cmp-bl">' + esc(short(x.id)) + '</span><div class="cmp-bt2"><div class="cmp-bt"><i style="--w:' + (x.value / max * 100).toFixed(2) + '%;background:#00a888" data-tip="' + esc(short(x.id) + " · value " + inr(x.value)) + '"></i></div><div class="cmp-bt"><i style="--w:' + (x.fee / max * 100).toFixed(2) + '%;background:#e76624" data-tip="' + esc(short(x.id) + " · fee " + inr(x.fee)) + '"></i></div></div><b>' + (x.fee ? (x.value / x.fee).toFixed(1) + "×" : "∞") + '</b></div>';
    }).join("") + '</div>';
  }
  function series(x) {
    var monthlySpend = x.annualSpend / 12, cum = 0, out = [], card = S.cards[x.id];
    for (var m = 1; m <= 12; m++) {
      cum += (x.rewards + x.fuelSaved) / 12;
      if (m === 1) cum += x.welcome - x.fee;
      x.milestonesReached.forEach(function (ms) { if (monthlySpend > 0 && Math.ceil(ms.spend / monthlySpend) === m) cum += ms.value; });
      out.push(cum);
    }
    return out;
  }
  function projection(r, short) {
    var W = 640, H = 220, pl = 56, pr = 12, pt = 12, pb = 26;
    var S2 = r.map(function (x) { return { id: x.id, v: series(x) }; });
    var all = [].concat.apply([0], S2.map(function (s) { return s.v; }));
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all); if (hi === lo) hi = lo + 1;
    var X = function (m) { return pl + (m - 1) / 11 * (W - pl - pr); }, Y = function (v) { return pt + (hi - v) / (hi - lo) * (H - pt - pb); };
    var ticks = [lo, (lo + hi) / 2, hi];
    var grid = ticks.map(function (t) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(t).toFixed(1) + '" y2="' + Y(t).toFixed(1) + '" class="g"/><text x="' + (pl - 6) + '" y="' + (Y(t) + 4).toFixed(1) + '" text-anchor="end">' + inr(t) + '</text>'; }).join("");
    var zero = lo < 0 ? '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" class="z"/>' : "";
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map(function (n, i) { return (i % 2 ? "" : '<text x="' + X(i + 1).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">M' + (i + 1) + '</text>'); }).join("");
    var lines = S2.map(function (s) { var d = s.v.map(function (v, i) { return (i ? "L" : "M") + X(i + 1).toFixed(1) + " " + Y(v).toFixed(1); }).join(" "); return '<path d="' + d + '" stroke="' + colorFor(s.id) + '" class="ln"/>'; }).join("");
    var data = esc(JSON.stringify(S2.map(function (s) { return { n: short(s.id), c: colorFor(s.id), v: s.v.map(Math.round) }; })));
    return legend(S2.map(function (s) { return [short(s.id), colorFor(s.id)]; })) +
      '<div class="cmp-proj" data-proj="' + data + '" data-geo="' + [W, H, pl, pr].join(",") + '"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Running net benefit over 12 months for each card">' + grid + zero + months + lines + '<line class="xh" x1="0" x2="0" y1="' + pt + '" y2="' + (H - pb) + '" style="opacity:0"/></svg></div>' +
      '<p class="mut cmp-note">Fee charged in month 1; milestones added in the month your spend crosses them. ' + r.map(function (x) { return esc(short(x.id)) + " ≈ " + inr(x.net / 12) + "/month"; }).join(" · ") + '</p>';
  }

  /* ---------- side-by-side details table ---------- */
  function loungeN(l) { if (!l) return 0; var d = l.domestic === "unlimited" ? 999 : (l.domestic || 0), i = l.international === "unlimited" ? 999 : (l.international || 0); return d + i; }
  function loungeTxt(l) { if (!l || !loungeN(l)) return "None"; var f = function (v) { return v === "unlimited" ? "Unlimited" : v; }; return f(l.domestic) + " domestic · " + f(l.international) + " international<small>" + esc(l.note || "") + "</small>"; }
  function detailTable(X) {
    var C = X.sel.map(function (id) { return S.cards[id]; }), R = X.sel.map(function (id) { return X.R[id]; });
    var m = function (f) { return C.map(f); };
    return '<div class="cmp-tw"><table class="cmp-t cmp-dt">' + head(X) + '<tbody>' +
      row("Joining fee", m(function (c) { return c.fees.joining ? inr(c.fees.joining) : "Free"; }), m(function (c) { return c.fees.joining; }), true, "plus GST") +
      row("Annual fee", m(function (c) { return (c.fees.annual ? inr(c.fees.annual) : "Free") + "<small>" + esc(c.fees.waiverNote || "") + "</small>"; }), m(function (c) { return c.fees.annual; }), true, "plus GST") +
      row("Cashback / value back", m(function (c, i) { return E.pct(R[i].effectiveRate, 2) + " on your spend<small>" + esc(c.rewards.type === "cashback" ? "Cashback" : c.rewards.currency) + "</small>"; }), R.map(function (r) { return r.effectiveRate; })) +
      row("Reward points & conversion", m(function (c) { return esc(c.rewards.earnText) + "<small>" + esc(c.rewards.valueNote) + "</small>"; })) +
      row("Welcome benefit", m(function (c) { return esc(c.welcome ? c.welcome.text : "—"); }), m(function (c) { return c.welcome ? c.welcome.value : 0; })) +
      row("Dining", m(function (c) { return esc(c.dining); }), R.map(function (r) { return r.byCat.dining; }), false, "best = most earned on your dining") +
      row("Shopping", m(function (c) { return esc(c.shopping); }), R.map(function (r) { return r.byCat.shopping; }), false, "best = most earned on your shopping") +
      row("Travel", m(function (c) { return esc(c.travel); }), R.map(function (r) { return r.byCat.travel; }), false, "best = most earned on your travel") +
      row("Airport lounges", m(function (c) { return loungeTxt(c.lounge); }), m(function (c) { return loungeN(c.lounge); })) +
      row("Fuel surcharge waiver", m(function (c) { return c.fuel ? c.fuel.pct + "%" + (c.fuel.cap ? " up to " + inr(c.fuel.cap) + "/month" : "") + (c.fuel.maxTxn ? "<small>on ₹" + (c.fuel.minTxn || 0).toLocaleString("en-IN") + "–" + c.fuel.maxTxn.toLocaleString("en-IN") + " transactions" + (c.fuel.note ? ", " + esc(c.fuel.note) : "") + "</small>" : "") : "None"; }), m(function (c) { return c.fuel ? (c.fuel.cap == null ? 99999 : c.fuel.cap) : 0; })) +
      row("Forex markup", m(function (c) { return c.forex + "%"; }), m(function (c) { return c.forex; }), true) +
      row("Milestone benefits", m(function (c) { return c.milestones.length ? "<ul>" + c.milestones.map(function (x) { return "<li>" + esc(x.text) + "</li>"; }).join("") + "</ul>" : "None"; }), R.map(function (r) { return r.milestones; }), false, "best = most reached at your spend") +
      row("Redemption", m(function (c) { return esc(c.redemption.text) + "<small>Points expiry: " + esc(c.redemption.expiry) + " · flexibility " + c.redemption.flex + "/5</small>"; }), m(function (c) { return c.redemption.flex; })) +
      row("Limits & exclusions", m(function (c) { return esc(c.limits) + (c.exclusions.length ? "<small>No rewards on: " + esc(c.exclusions.join(", ")) + "</small>" : ""); })) +
      row("Interest & charges", m(function (c) { return c.charges.interestMonthly + "% a month (" + c.charges.interestAnnual + "% a year)<small>Late fee: " + esc(c.charges.lateFee) + " · Cash withdrawal: " + esc(c.charges.cashAdvance) + "</small>"; }), m(function (c) { return c.charges.interestMonthly; }), true) +
      row("Official terms", m(function (c) { return c.url ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer" class="cmp-link">Bank’s card page ↗</a>' : '<span class="mut">Added by you</span>'; })) +
      '</tbody></table></div>';
  }

  function method() {
    return '<section class="card cmp-sec cmp-method" id="cmpMethod"><h2>How we calculate</h2><div class="cmp-mg">' +
      '<div><h4>Rewards</h4><p class="mut">Each category of your spend earns the card’s published rate, converted to rupees at the point value shown in the card’s details. Monthly caps, shared caps and excluded categories (fuel, rent, wallet loads and others) are applied. Your online-shopping and food-delivery shares decide which rate applies.</p></div>' +
      '<div><h4>Fees</h4><p class="mut">Annual fee plus 18% GST, or zero when your yearly spend reaches the card’s fee-waiver level. “First year” uses the joining fee and counts the welcome benefit.</p></div>' +
      '<div><h4>Milestones & fuel</h4><p class="mut">Milestones count only when your yearly spend reaches them. The fuel surcharge waiver counts as money saved, up to the card’s monthly cap.</p></div>' +
      '<div><h4>Score out of 100</h4><p class="mut">Reward potential 30 (your effective rate vs the best card here) · Annual fees 20 (full marks when rewards cover the fee 4×, or no fee) · Spending compatibility 20 (how close the card gets to the best card in each category, weighted by your spend) · Benefits 15 (lounges 6, forex markup 4, fuel waiver 2, milestone reached 3) · Redemption flexibility 15.</p></div>' +
      '<div><h4>What this is not</h4><p class="mut">These are estimates from demonstration data, not guaranteed returns or financial advice. Merchant category codes, bank rule changes and how you redeem change the real figure. Always check the bank’s current terms.</p></div>' +
      '<div><h4>Your data</h4><p class="mut">Your picks and spending stay on this device. We never ask for card numbers, CVV or expiry dates.</p></div></div></section>';
  }

  /* ---------- details modal ---------- */
  function details(id) {
    var c = S.cards[id]; if (!c) return;
    var r = E.simulate(c, S.spend, S.opts);
    var rows = [
      ["Annual fee", (c.fees.annual ? inr(c.fees.annual) : "Free") + " · " + c.fees.waiverNote], ["Joining fee", c.fees.joining ? inr(c.fees.joining) : "Free"],
      ["Rewards", c.rewards.earnText], ["Point value", c.rewards.valueNote], ["Welcome", c.welcome ? c.welcome.text : "—"],
      ["Dining", c.dining], ["Shopping", c.shopping], ["Travel", c.travel], ["Lounges", (c.lounge && c.lounge.note) || "None"],
      ["Fuel", c.fuel ? c.fuel.pct + "% surcharge waiver" + (c.fuel.cap ? ", up to " + inr(c.fuel.cap) + " a month" : "") : "None"], ["Forex markup", c.forex + "%"],
      ["Milestones", c.milestones.length ? c.milestones.map(function (m) { return m.text; }).join("; ") : "None"], ["Redemption", c.redemption.text + " (expiry: " + c.redemption.expiry + ")"],
      ["Exclusions", c.exclusions.join(", ") || "None entered"], ["Limits", c.limits], ["Interest", c.charges.interestMonthly + "% a month (" + c.charges.interestAnnual + "% a year)"],
      ["Late fee", c.charges.lateFee], ["Cash withdrawal", c.charges.cashAdvance]
    ];
    var m = document.createElement("div"); m.className = "cmp-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", name(c));
    m.innerHTML = '<div class="cmp-mbox glass"><button class="cmp-x cmp-close" aria-label="Close">×</button><div class="cmp-face big sk-' + esc(c.manual ? "man" : c.skin) + '"><span class="cmp-iss">' + esc(c.issuer) + '</span><b>' + esc(c.name) + '</b><span class="cmp-net">' + esc(NET[c.network] || "") + '</span></div>' +
      '<div class="cmp-mstat"><div><span>Net on your spend</span><b>' + inr(r.net) + '</b></div><div><span>Effective rate</span><b>' + E.pct(r.effectiveRate, 2) + '</b></div><div><span>Fee</span><b>' + (r.fee ? inr(r.fee) : r.feeWaived ? "Waived" : "Free") + '</b></div></div>' +
      '<dl class="cmp-dl">' + rows.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join("") + '</dl>' +
      '<p class="mut cmp-note">' + esc(c.manual ? "Details you entered yourself." : (S.meta && S.meta.note) || "") + '</p>' + (c.url ? '<a class="btn" href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">Check the bank’s current terms ↗</a>' : "") + '</div>';
    var prev = document.activeElement;
    var close = function () { m.remove(); document.removeEventListener("keydown", key); prev && prev.focus && prev.focus(); };
    var key = function (e) { if (e.key === "Escape") close(); };
    m.onclick = function (e) { if (e.target === m || e.target.closest(".cmp-close")) close(); };
    document.addEventListener("keydown", key); document.body.appendChild(m); q1(".cmp-close", m).focus();
  }

  /* ---------- AI explanation (only when the assistant is switched on) ---------- */
  function askAI() {
    var box = q1("#cmpAi"); if (!box || !LAST) return;
    if (!S.me) { box.innerHTML = '<p class="mut">Log in to ask Swiype.</p>'; return; }
    var X = LAST, top = X.selR.slice().sort(function (a, b) { return b.net - a.net; });
    var msg = "Explain briefly which of my compared cards suits me and why. Monthly spend: " + E.CATS.map(function (c) { return E.CAT_LABEL[c] + " ₹" + (S.spend[c] || 0); }).join(", ") + ". Estimates per year: " +
      top.map(function (x) { return name(S.cards[x.id]) + " net ₹" + Math.round(x.net) + " (fee ₹" + Math.round(x.fee) + ")"; }).join("; ") + ". I hold: " + (S.owned.map(function (id) { return name(S.cards[id]); }).join(", ") || "none") + ".";
    box.innerHTML = '<div class="cmp-ai mut" role="status">Swiype is thinking…</div>';
    fetch("/api/ai/chat", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: msg.slice(0, 1000) }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) { box.innerHTML = '<div class="cmp-ai">' + (x.ok ? esc(x.j.reply || x.j.text || "").replace(/\n/g, "<br>") : '<span class="mut">' + esc(x.j.error || "Swiype couldn't answer right now.") + '</span>') + '</div>'; })
      .catch(function () { box.innerHTML = '<div class="cmp-ai mut">Swiype couldn’t answer right now.</div>'; });
  }

  /* ---------- small helpers ---------- */
  function toast(t) { var d = document.createElement("div"); d.className = "cmp-toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.classList.add("out"); setTimeout(function () { d.remove(); }, 400); }, 1800); }
  function animate(el) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      qa("[data-off]", el).forEach(function (c) { c.style.strokeDashoffset = c.dataset.off; });
      qa(".cmp-bt i, .cmp-bar i", el).forEach(function (i) { i.classList.add("in"); });
      qa("[data-count]", el).forEach(function (b) {
        var t = +b.dataset.count, s = performance.now(), d = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
        (function step(n) { var p = d ? Math.min(1, (n - s) / d) : 1; b.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(s);
      });
    }); });
  }

  /* one tooltip for every chart mark and the projection crosshair */
  var tip = null;
  function showTip(text, x, y) {
    if (!tip) { tip = document.createElement("div"); tip.className = "cmp-tip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip); }
    tip.innerHTML = text; tip.style.display = "block";
    var w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, x - w / 2)) + "px"; tip.style.top = Math.max(8, y - h - 14) + "px";
  }
  function hideTip() { if (tip) tip.style.display = "none"; }

  document.addEventListener("pointermove", function (e) {
    if (!q1("#cmp")) return;
    var t = e.target.closest && e.target.closest("[data-tip]");
    if (t) { showTip(esc(t.dataset.tip), e.clientX, e.clientY); return; }
    var p = e.target.closest && e.target.closest(".cmp-proj");
    if (p) {
      var g = p.dataset.geo.split(",").map(Number), W = g[0], pl = g[2], pr = g[3], svg = q1("svg", p), r = svg.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width * W, m = Math.round((x - pl) / (W - pl - pr) * 11) + 1; m = Math.max(1, Math.min(12, m));
      var data = JSON.parse(p.dataset.proj), xh = q1(".xh", svg), X = pl + (m - 1) / 11 * (W - pl - pr);
      xh.setAttribute("x1", X); xh.setAttribute("x2", X); xh.style.opacity = 1;
      showTip("<b>Month " + m + "</b>" + data.map(function (s) { return '<div><i style="background:' + s.c + '"></i>' + esc(s.n) + ": " + inr(s.v[m - 1]) + "</div>"; }).join(""), e.clientX, r.top + 10);
      return;
    }
    hideTip(); qa(".cmp-proj .xh").forEach(function (l) { l.style.opacity = 0; });
  }, { passive: true });

  document.addEventListener("click", function (e) {
    if (!q1("#cmp")) return;
    var a = e.target.closest("[data-add]"), rm = e.target.closest("[data-rm]"), own = e.target.closest("[data-own]"), det = e.target.closest("[data-det]"), j = e.target.closest("[data-jump]");
    if (a && !a.disabled) {
      var id = a.dataset.add, i = S.selected.indexOf(id);
      if (i >= 0) S.selected.splice(i, 1); else if (S.selected.length < MAX_SEL) { S.selected.push(id); colorFor(id); }
      save(); renderPick(); renderOut(); return;
    }
    if (rm) { var k = S.selected.indexOf(rm.dataset.rm); if (k >= 0) S.selected.splice(k, 1); delete S.color[rm.dataset.rm]; S.selected.forEach(colorFor); save(); renderPick(); renderOut(); return; }
    if (own) { var o = own.dataset.own, n = S.owned.indexOf(o); if (n >= 0) S.owned.splice(n, 1); else S.owned.push(o); save(); renderPick(); renderOut(); return; }
    if (det) { details(det.dataset.det); return; }
    if (j) { e.preventDefault(); var t = document.getElementById(j.dataset.jump) || document.getElementById("cmpOut"); t && t.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

  /* ---------- page registration ---------- */
  P.compare = function () {
    return T("Compare your cards", "Pick your cards, enter how you spend, and see which one really pays you back.") +
      '<div class="w cmp" id="cmp"><div class="cmp-load"><div class="sk"></div><div class="sk"></div></div></div>';
  };
  var _fx = fx;
  fx = function () { _fx.apply(this, arguments); if ((location.hash || "").slice(1) === "compare") load(); };

  // Apps page tile and Home links
  try {
    if (typeof HUB !== "undefined" && !HUB.some(function (h) { return h[0] === "compare"; })) HUB.push(["compare", "chart", "Compare your cards", "Side by side, on your spend"]);
    if (typeof AM !== "undefined") AM.compare = ["Grow", "chart", "bars", "See which card pays you most.", "Side-by-side on 15 parameters;Spending simulator with instant results;Score out of 100 and missed rewards", "22 cards"];
  } catch (e) {}

  if ((location.hash || "").slice(1) === "compare" && typeof route === "function") route();
})();
