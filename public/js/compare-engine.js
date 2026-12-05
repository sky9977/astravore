/* Swipit Compare engine: pure calculations, no page code.
 * Works in the browser (window.SwipitEngine) and in Node (module.exports) for tests.
 *
 * Everything here is an ESTIMATE built from each card's published structure
 * (rates, caps, exclusions, milestones, fees). Real rewards depend on merchant
 * categories, the bank's current terms and how you redeem.
 */
(function (root) {
  "use strict";

  var CATS = ["shopping", "dining", "travel", "grocery", "fuel", "subs", "other"];
  var CAT_LABEL = { shopping: "Shopping", dining: "Dining", travel: "Travel", grocery: "Groceries", fuel: "Fuel", subs: "Online subscriptions", other: "Other expenses" };
  var GST = 0.18;
  var MAX_MONTHLY = 10000000; // ₹1 crore per category per month: anything above is rejected as a typo

  function inr(n) {
    var v = Math.round(Number(n) || 0), neg = v < 0; v = Math.abs(v);
    var s = String(v), last3 = s.slice(-3), rest = s.slice(0, -3);
    if (rest) last3 = "," + last3;
    return (neg ? "−₹" : "₹") + rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + last3;
  }
  function pct(n, d) { return (Math.round((Number(n) || 0) * Math.pow(10, d == null ? 1 : d)) / Math.pow(10, d == null ? 1 : d)) + "%"; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* Validate and clean a spend object. Returns { spend, errors }. */
  function cleanSpend(raw) {
    var spend = {}, errors = {};
    CATS.forEach(function (c) {
      var v = raw && raw[c];
      if (v === "" || v == null) { spend[c] = 0; return; }
      var n = typeof v === "number" ? v : Number(String(v).replace(/[,\s₹]/g, ""));
      if (!Number.isFinite(n) || n < 0) { errors[c] = "Enter an amount of ₹0 or more."; spend[c] = 0; return; }
      if (n > MAX_MONTHLY) { errors[c] = "That looks too high for one month."; spend[c] = 0; return; }
      spend[c] = Math.round(n);
    });
    return { spend: spend, errors: errors };
  }

  /* Split the seven simulator categories into the card's rate keys. */
  function splitSpend(spend, opts) {
    var on = clamp(opts && opts.onlineShop != null ? opts.onlineShop : 0.7, 0, 1);
    var dn = clamp(opts && opts.onlineDine != null ? opts.onlineDine : 0.5, 0, 1);
    return {
      shopOnline: { cat: "shopping", amt: spend.shopping * on },
      shopOffline: { cat: "shopping", amt: spend.shopping * (1 - on) },
      dineOnline: { cat: "dining", amt: spend.dining * dn },
      dineOffline: { cat: "dining", amt: spend.dining * (1 - dn) },
      travel: { cat: "travel", amt: spend.travel },
      grocery: { cat: "grocery", amt: spend.grocery },
      fuel: { cat: "fuel", amt: spend.fuel },
      subs: { cat: "subs", amt: spend.subs },
      other: { cat: "other", amt: spend.other }
    };
  }

  /* Annual estimate for one card.
   * opts: { onlineShop, onlineDine, year: "ongoing" | "first" } */
  function simulate(card, spend, opts) {
    opts = opts || {};
    var parts = splitSpend(spend, opts), keys = Object.keys(parts);
    var monthly = {}, capped = [], excluded = [], groupSum = {};
    var totalMonthly = 0, eligibleMonthly = 0;

    keys.forEach(function (k) {
      var p = parts[k], r = card.rates[k] || { r: 0 }, raw = 0;
      totalMonthly += p.amt;
      if (r.x) { if (p.amt > 0) excluded.push({ key: k, cat: p.cat, amount: p.amt }); monthly[k] = 0; return; }
      eligibleMonthly += p.amt;
      raw = p.amt * r.r / 100;
      if (r.cap != null && raw > r.cap) { capped.push({ key: k, cat: p.cat, lost: raw - r.cap, cap: r.cap, label: CAT_LABEL[p.cat] }); raw = r.cap; }
      monthly[k] = raw;
      if (r.g) groupSum[r.g] = (groupSum[r.g] || 0) + raw;
    });

    // Shared caps: categories in one group share a monthly ceiling.
    Object.keys(groupSum).forEach(function (g) {
      var cap = card.capGroups[g].cap, sum = groupSum[g];
      if (sum > cap) {
        var f = cap / sum;
        keys.forEach(function (k) { var r = card.rates[k]; if (r && r.g === g) monthly[k] *= f; });
        capped.push({ group: g, lost: sum - cap, cap: cap, label: card.capGroups[g].label });
      }
    });

    var base = keys.reduce(function (s, k) { return s + monthly[k]; }, 0), bonus = 0, bonusText = "";
    if (card.bonus && card.bonus.type === "aboveMonthly" && eligibleMonthly > card.bonus.threshold) {
      var avg = eligibleMonthly ? base / eligibleMonthly * 100 : 0;
      bonus = Math.max(0, (eligibleMonthly - card.bonus.threshold) * (card.bonus.rate - avg) / 100);
      bonusText = card.bonus.text;
    } else if (card.bonus && card.bonus.type === "monthlyFlat" && totalMonthly >= card.bonus.minMonthly) {
      bonus = card.bonus.value; bonusText = card.bonus.text;
    }

    var byCat = {};
    CATS.forEach(function (c) { byCat[c] = 0; });
    keys.forEach(function (k) { byCat[parts[k].cat] += monthly[k] * 12; });
    if (bonus && eligibleMonthly) keys.forEach(function (k) { if (!(card.rates[k] || {}).x) byCat[parts[k].cat] += bonus * 12 * parts[k].amt / eligibleMonthly; });

    var annualSpend = totalMonthly * 12;
    var rewards = (base + bonus) * 12;
    var reached = (card.milestones || []).filter(function (m) { return annualSpend >= m.spend; });
    var milestones = reached.reduce(function (s, m) { return s + m.value; }, 0);
    var next = (card.milestones || []).filter(function (m) { return annualSpend < m.spend; }).sort(function (a, b) { return a.spend - b.spend; })[0] || null;

    var fuelSaved = 0;
    if (card.fuel && spend.fuel > 0) {
      var f = spend.fuel * card.fuel.pct / 100;
      fuelSaved = (card.fuel.cap != null ? Math.min(f, card.fuel.cap) : f) * 12;
    }

    var first = opts.year === "first";
    var waived = !first && card.fees.waiverSpend != null && annualSpend >= card.fees.waiverSpend;
    var feeBase = first ? card.fees.joining : (waived ? 0 : card.fees.annual);
    var fee = feeBase * (1 + GST);
    var welcome = first && card.welcome ? (card.welcome.value || 0) : 0;
    var value = rewards + milestones + fuelSaved + welcome;
    var isCash = card.rewards.type === "cashback";

    return {
      id: card.id,
      annualSpend: annualSpend,
      rewards: rewards,
      cashback: isCash ? rewards : 0,
      rewardValue: isCash ? 0 : rewards,
      milestones: milestones, milestonesReached: reached, nextMilestone: next,
      fuelSaved: fuelSaved,
      welcome: welcome,
      fee: fee, feeBase: feeBase, feeWaived: waived,
      waiverGap: (!first && !waived && card.fees.waiverSpend != null) ? card.fees.waiverSpend - annualSpend : null,
      value: value,
      net: value - fee,
      monthlyNet: (value - fee) / 12,
      effectiveRate: annualSpend ? (rewards + milestones) / annualSpend * 100 : 0,
      byCat: byCat,
      capped: capped, excluded: excluded,
      bonus: bonus * 12, bonusText: bonusText
    };
  }

  /* Category rate actually earned on this spend (after caps), in %. */
  function catRate(res, c, spend) { return spend[c] > 0 ? res.byCat[c] / (spend[c] * 12) * 100 : 0; }

  /* Score out of 100, with every part explained.
   * ctx: { results: [all results being compared], cards: {id: card}, spend } */
  function score(card, res, ctx) {
    var others = ctx.results, spend = ctx.spend, total = res.annualSpend || 1;
    var bestRate = Math.max.apply(null, others.map(function (r) { return r.effectiveRate; }).concat([0.0001]));
    var reward = 30 * clamp(res.effectiveRate / bestRate, 0, 1);

    var feeScore, feeWhy;
    if (res.fee === 0) { feeScore = 20; feeWhy = res.feeWaived ? "Annual fee waived at your spend." : "No annual fee."; }
    else {
      var cover = (res.rewards + res.milestones + res.fuelSaved) / res.fee;
      feeScore = 20 * clamp(cover / 4, 0, 1);
      feeWhy = "Rewards cover the fee " + (Math.round(cover * 10) / 10) + "× (full marks at 4×).";
    }

    var compat = 0, spendTotal = 0;
    CATS.forEach(function (c) {
      if (!spend[c]) return;
      spendTotal += spend[c];
      var best = Math.max.apply(null, others.map(function (r) { return catRate(r, c, spend); }).concat([0.0001]));
      compat += spend[c] * clamp(catRate(res, c, spend) / best, 0, 1);
    });
    var fit = spendTotal ? 20 * compat / spendTotal : 0;

    var L = card.lounge || {}, lounge = 0;
    var dom = L.domestic === "unlimited" ? 99 : (L.domestic || 0), intl = L.international === "unlimited" ? 99 : (L.international || 0);
    if (dom >= 99 || intl >= 99) lounge = 6; else if (dom + intl >= 12) lounge = 5; else if (dom + intl >= 8) lounge = 4; else if (dom + intl > 0) lounge = 2;
    var forex = card.forex <= 2 ? 4 : card.forex <= 2.5 ? 2 : 0;
    var fuel = card.fuel ? 2 : 0, ms = res.milestonesReached.length ? 3 : 0;
    var benefits = lounge + forex + fuel + ms;

    var redeem = 15 * card.redemption.flex / 5;

    var parts = [
      { key: "reward", label: "Reward potential", max: 30, value: reward, why: "Earns " + pct(res.effectiveRate, 2) + " on your spend; the best card here earns " + pct(bestRate, 2) + "." },
      { key: "fees", label: "Annual fees", max: 20, value: feeScore, why: feeWhy },
      { key: "fit", label: "Spending compatibility", max: 20, value: fit, why: "How close this card gets to the best card in each category you spend in, weighted by your spend." },
      { key: "benefits", label: "Benefits", max: 15, value: benefits, why: "Lounges " + lounge + "/6, forex markup " + forex + "/4, fuel waiver " + fuel + "/2, milestone reached " + ms + "/3." },
      { key: "redeem", label: "Redemption flexibility", max: 15, value: redeem, why: card.redemption.text }
    ];
    var totalScore = Math.round(parts.reduce(function (s, p) { return s + p.value; }, 0));
    return { total: clamp(totalScore, 0, 100), parts: parts.map(function (p) { p.value = Math.round(p.value * 10) / 10; return p; }) };
  }

  function nameOf(c) { return c.issuer + " " + c.name; }

  /* Answers the recommendation questions with reasons.
   * cards: {id: card}; selected: [ids]; owned: [ids]; all: results for the whole database. */
  function recommend(ctx) {
    var cards = ctx.cards, spend = ctx.spend, sel = ctx.selected, all = ctx.all, owned = ctx.owned || [];
    var R = {}; all.forEach(function (r) { R[r.id] = r; });
    var selR = sel.map(function (id) { return R[id]; }).filter(Boolean);
    var out = [];
    if (!selR.length || !all.length) return out;
    var byNet = function (a, b) { return b.net - a.net; };
    var total = selR[0].annualSpend;

    var bestSel = selR.slice().sort(byNet)[0], cs = cards[bestSel.id];
    var why = [];
    var topCat = CATS.filter(function (c) { return spend[c] > 0; }).sort(function (a, b) { return bestSel.byCat[b] - bestSel.byCat[a]; })[0];
    if (topCat) why.push("Most of its value comes from " + CAT_LABEL[topCat].toLowerCase() + " (" + inr(bestSel.byCat[topCat]) + " a year).");
    if (bestSel.milestones) why.push("You reach " + bestSel.milestonesReached.length + " milestone" + (bestSel.milestonesReached.length > 1 ? "s" : "") + " worth " + inr(bestSel.milestones) + ".");
    why.push(bestSel.fee ? "After its " + inr(bestSel.fee) + " fee (with GST) you keep " + inr(bestSel.net) + "." : "There is no fee to pay at your spend, so you keep all " + inr(bestSel.value) + ".");
    out.push({ q: "Which of these cards is best for your spending?", card: bestSel.id, headline: nameOf(cs), amount: bestSel.net, why: why });

    var bestAll = all.slice().sort(byNet)[0], ca = cards[bestAll.id];
    out.push({ q: "Which card gives the highest net annual value?", card: bestAll.id, headline: nameOf(ca), amount: bestAll.net,
      why: [
        "Out of " + all.length + " cards in our database, it leaves the most in your pocket: about " + inr(bestAll.net) + " a year after fees.",
        "Effective reward rate on your spend: " + pct(bestAll.effectiveRate, 2) + ".",
        sel.indexOf(bestAll.id) >= 0 ? "It is already in your comparison." : "It is not in your comparison yet; add it to see it side by side."
      ] });

    function bestFor(cat, ref, title) {
      var amt = spend[cat] > 0 ? spend[cat] : ref, s2 = {}; CATS.forEach(function (c) { s2[c] = 0; }); s2[cat] = amt;
      var scored = Object.keys(cards).map(function (id) { return { id: id, r: simulate(cards[id], s2, ctx.opts) }; })
        .sort(function (a, b) { return (b.r.byCat[cat] + b.r.milestones) - (a.r.byCat[cat] + a.r.milestones); });
      var w = scored[0], c = cards[w.id], why2 = [];
      why2.push((spend[cat] > 0 ? "On your " : "On a sample ") + inr(amt) + " a month of " + CAT_LABEL[cat].toLowerCase() + ", it returns about " + inr(w.r.byCat[cat]) + " a year.");
      var rk = cat === "travel" ? "travel" : "shopOnline", rr = c.rates[rk];
      if (rr && rr.note) why2.push(rr.note + ".");
      if (cat === "travel") { var L = c.lounge || {}; why2.push("Lounges: " + (L.note || "none") + ". Forex markup " + c.forex + "%."); }
      else why2.push(c.shopping);
      if (!(spend[cat] > 0)) why2.push("You entered no " + CAT_LABEL[cat].toLowerCase() + " spend, so this uses ₹" + ref.toLocaleString("en-IN") + " a month as an example.");
      return { q: title, card: w.id, headline: nameOf(c), amount: w.r.byCat[cat], why: why2 };
    }
    out.push(bestFor("travel", 10000, "Which card is best for travel?"));
    out.push(bestFor("shopping", 10000, "Which card is best for shopping?"));

    var ownedR = owned.map(function (id) { return R[id]; }).filter(Boolean);
    ownedR.forEach(function (r) {
      var c = cards[r.id], verdict, why3 = [];
      var share = bestAll.net > 0 ? r.net / bestAll.net : 0;
      if (r.net <= 0) { verdict = "Review it"; why3.push("At your spend it costs more (" + inr(r.fee) + " fee) than it gives back (" + inr(r.value) + ")."); }
      else if (r.fee > 0 && r.value < r.fee * 1.5) { verdict = "Borderline"; why3.push("It only just covers its " + inr(r.fee) + " fee, earning " + inr(r.value) + "."); }
      else { verdict = "Worth keeping"; why3.push("It earns " + inr(r.value) + " a year" + (r.fee ? " against a " + inr(r.fee) + " fee" : " with no fee") + "."); }
      if (r.waiverGap != null && r.waiverGap > 0 && r.waiverGap < total * 0.3) why3.push("Spend " + inr(r.waiverGap) + " more a year and the fee is waived.");
      if (share < 0.6 && bestAll.id !== r.id) why3.push("The best card for you earns " + inr(bestAll.net - r.net) + " more a year.");
      out.push({ q: "Is your " + nameOf(c) + " worth keeping?", card: r.id, headline: verdict, amount: r.net, why: why3, kind: "keep" });
    });

    // Best card to ADD: maximise the combined wallet (each category goes to whichever card earns more).
    if (ownedR.length) {
      var walletVal = function (ids) {
        var v = 0; CATS.forEach(function (c) { v += Math.max.apply(null, ids.map(function (id) { return R[id].byCat[c]; })); });
        ids.forEach(function (id) { v += R[id].milestones + R[id].fuelSaved - R[id].fee; });
        return v;
      };
      var current = walletVal(owned.filter(function (id) { return R[id]; }));
      var bestAdd = null;
      all.forEach(function (r) {
        if (owned.indexOf(r.id) >= 0) return;
        var v = walletVal(owned.filter(function (id) { return R[id]; }).concat([r.id])) - current;
        if (!bestAdd || v > bestAdd.gain) bestAdd = { id: r.id, gain: v };
      });
      if (bestAdd && bestAdd.gain > 500) {
        var cb = cards[bestAdd.id], gainCats = CATS.filter(function (c) { return spend[c] > 0 && R[bestAdd.id].byCat[c] > Math.max.apply(null, owned.filter(function (id) { return R[id]; }).map(function (id) { return R[id].byCat[c]; })); });
        out.push({ q: "Is there another card that could offer better benefits?", card: bestAdd.id, headline: "Add " + nameOf(cb), amount: bestAdd.gain, kind: "add",
          why: ["Using it for " + gainCats.map(function (c) { return CAT_LABEL[c].toLowerCase(); }).join(", ") + " and your current cards for the rest adds about " + inr(bestAdd.gain) + " a year, after its fee.",
                "Estimate assumes you use each card where it earns most."] });
      } else {
        out.push({ q: "Is there another card that could offer better benefits?", card: null, headline: "Your wallet is already strong", amount: 0, kind: "add",
          why: ["No card in our database adds more than ₹500 a year to the cards you hold, at your spend."] });
      }
    }
    return out;
  }

  /* "You're missing out": gaps, unused benefits, caps and unrecovered fees for the cards you own. */
  function missingOut(ctx) {
    var cards = ctx.cards, spend = ctx.spend, all = ctx.all, owned = (ctx.owned || []).filter(function (id) { return cards[id]; });
    var R = {}; all.forEach(function (r) { R[r.id] = r; });
    var items = [];
    if (!owned.length) return items;
    CATS.forEach(function (c) {
      if (!(spend[c] > 0)) return;
      var mine = owned.map(function (id) { return { id: id, v: R[id].byCat[c] }; }).sort(function (a, b) { return b.v - a.v; })[0];
      var best = all.map(function (r) { return { id: r.id, v: r.byCat[c] }; }).sort(function (a, b) { return b.v - a.v; })[0];
      var gap = best.v - mine.v, rate = mine.v / (spend[c] * 12) * 100;
      if (gap > 1000 || (rate < 1 && gap > 100)) {
        items.push({ type: "category", cat: c, amount: gap, card: best.id,
          title: CAT_LABEL[c] + ": " + (rate < 1 ? "your cards earn only " + pct(rate, 2) : "you could earn " + inr(gap) + " more"),
          text: "Your best card here returns " + inr(mine.v) + " a year. " + nameOf(cards[best.id]) + " would return about " + inr(best.v) + "." });
      }
    });
    owned.forEach(function (id) {
      var c = cards[id], r = R[id], L = c.lounge || {};
      var hasLounge = L.domestic === "unlimited" || L.international === "unlimited" || (L.domestic || 0) + (L.international || 0) > 0;
      if (hasLounge && !(spend.travel > 0)) items.push({ type: "benefit", card: id, amount: 0, title: "Lounge access you are not using", text: nameOf(c) + " includes lounge visits (" + L.note + "), but you entered no travel spend." });
      if (c.forex <= 2 && !(spend.travel > 0)) items.push({ type: "benefit", card: id, amount: 0, title: "Low forex markup unused", text: nameOf(c) + " charges only " + c.forex + "% on foreign spends; worth using it when you travel abroad." });
      if (r.nextMilestone && r.nextMilestone.spend - r.annualSpend <= Math.max(50000, r.annualSpend * 0.15))
        items.push({ type: "milestone", card: id, amount: r.nextMilestone.value, title: "A milestone is close", text: "Spend " + inr(r.nextMilestone.spend - r.annualSpend) + " more a year on " + nameOf(c) + " to unlock: " + r.nextMilestone.text + "." });
      r.capped.forEach(function (k) { if (k.lost * 12 > 300) items.push({ type: "cap", card: id, amount: k.lost * 12, title: "Rewards lost to a cap", text: nameOf(c) + ": " + k.label + " is capped at " + inr(k.cap) + " a month, so about " + inr(k.lost * 12) + " a year is not earned." }); });
      r.excluded.forEach(function (k) { if (k.amount > 0 && k.cat !== "fuel") items.push({ type: "excluded", card: id, amount: 0, title: CAT_LABEL[k.cat] + " earns nothing", text: nameOf(c) + " excludes this category from rewards." }); });
      if (r.fee > 0 && r.value < r.fee) items.push({ type: "fee", card: id, amount: r.fee - r.value, title: "Fee not recovered", text: nameOf(c) + " costs " + inr(r.fee) + " a year (with GST) but returns only " + inr(r.value) + " at your spend." });
      else if (r.waiverGap != null && r.waiverGap > 0 && r.waiverGap <= Math.max(60000, r.annualSpend * 0.2)) items.push({ type: "fee", card: id, amount: r.fee, title: "Fee waiver within reach", text: "Spend " + inr(r.waiverGap) + " more a year on " + nameOf(c) + " and its " + inr(r.fee) + " fee is waived." });
    });
    return items.sort(function (a, b) { return b.amount - a.amount; });
  }

  /* Build a card object from the "add a card manually" form. Returns { card, errors }. */
  function manualCard(f) {
    var errors = {}, n = function (k, min, max, label) {
      var v = Number(String(f[k] == null ? "" : f[k]).replace(/[,₹%\s]/g, ""));
      if (f[k] === "" || f[k] == null) v = 0;
      if (!Number.isFinite(v) || v < min || v > max) { errors[k] = label + " must be between " + min + " and " + max + "."; return 0; }
      return v;
    };
    var name = String(f.name || "").trim().slice(0, 40), issuer = String(f.issuer || "").trim().slice(0, 40);
    if (name.length < 2) errors.name = "Give the card a name.";
    if (issuer.length < 2) errors.issuer = "Enter the bank.";
    var base = n("base", 0, 20, "Base reward rate"), fee = n("fee", 0, 100000, "Annual fee"), join = n("join", 0, 100000, "Joining fee");
    var r = {
      shopping: n("shopping", 0, 50, "Shopping rate"), dining: n("dining", 0, 50, "Dining rate"), travel: n("travel", 0, 50, "Travel rate"),
      grocery: n("grocery", 0, 50, "Grocery rate"), fuel: n("fuel", 0, 50, "Fuel rate"), subs: n("subs", 0, 50, "Subscriptions rate")
    };
    var waiver = f.waiver === "" || f.waiver == null ? null : n("waiver", 0, 100000000, "Fee-waiver spend");
    var forex = n("forex", 0, 10, "Forex markup") || 3.5;
    var pick = function (v) { return { r: v || base }; };
    var card = {
      id: "manual-" + (name + "-" + issuer).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30),
      issuer: issuer, name: name, network: ["visa", "mc", "amex", "rupay", "diners"].indexOf(f.network) >= 0 ? f.network : "visa", skin: "vis", manual: true,
      tags: ["manual"],
      fees: { joining: join, annual: fee, waiverSpend: waiver, waiverNote: waiver ? "Fee waived on " + inr(waiver) + " annual spend" : "No fee waiver entered" },
      rewards: { type: f.type === "points" ? "points" : "cashback", currency: f.type === "points" ? "Points" : "Cashback", pointValue: 1, earnText: "Entered by you: " + base + "% base value back.", valueNote: "Rates you entered, as value back in %." },
      rates: { shopOnline: pick(r.shopping), shopOffline: pick(r.shopping), dineOnline: pick(r.dining), dineOffline: pick(r.dining), travel: pick(r.travel), grocery: pick(r.grocery), fuel: f.fuel === "" || f.fuel == null ? { r: 0, x: true } : { r: r.fuel }, subs: pick(r.subs), other: { r: base } },
      milestones: [], welcome: { text: "Not entered", value: 0 },
      dining: "Entered by you.", shopping: "Entered by you.", travel: "Entered by you.",
      lounge: { domestic: Math.round(n("lounges", 0, 100, "Lounge visits")), international: 0, note: (f.lounges ? f.lounges + " visits a year (entered by you)" : "Not entered") },
      fuel: null, forex: forex,
      redemption: { flex: f.type === "points" ? 3 : 5, expiry: "Not entered", text: "Entered by you." },
      exclusions: [], limits: "Caps and exclusions not entered; results may be optimistic.",
      charges: { interestMonthly: 3.75, interestAnnual: 45, lateFee: "Not entered", cashAdvance: "Not entered", overlimit: "Not entered" },
      url: null
    };
    return { card: card, errors: errors };
  }

  var E = { CATS: CATS, CAT_LABEL: CAT_LABEL, GST: GST, inr: inr, pct: pct, cleanSpend: cleanSpend, simulate: simulate, score: score, recommend: recommend, missingOut: missingOut, manualCard: manualCard, nameOf: nameOf };
  if (typeof module !== "undefined" && module.exports) module.exports = E;
  root.SwipitEngine = E;
})(typeof globalThis !== "undefined" ? globalThis : this);
