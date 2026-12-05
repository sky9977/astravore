/* Swipit · "What Swipit can do" section on Home: every feature, grouped, one tap away. */
(function () {
  "use strict";
  if (typeof P === "undefined" || typeof fx !== "function") return;

  var GROUPS = [
    ["Save more", "Make every swipe earn the most it can.", [
      ["compare", "chart", "Compare your cards", "Side by side on your spending, with a score out of 100.", "New"],
      ["advisor", "spark", "Card advisor", "Ranks cards by what they put back in your pocket."],
      ["shop", "bag", "Best card at checkout", "Best card and coupon shown before you pay."],
      ["rewards", "gift", "Rewards", "Coins, scratch cards and spin-to-win."],
      ["loyalty", "medal", "Loyalty and points", "Every card’s points with their real rupee value."]
    ]],
    ["Pay", "Bills, UPI and everyday payments in one place.", [
      ["bills", "card", "Credit card bills", "Every due date on one dashboard; pay in a tap."],
      ["upi", "scan", "Scan and pay", "UPI and QR payments with the best card picked."],
      ["recharge", "bolt", "Recharges", "Mobile, DTH and FASTag top-ups."],
      ["rent", "house", "Rent", "Pay rent by card and earn on it."]
    ]],
    ["Travel", "Book trips and earn more on them.", [
      ["flights", "plane", "Flights", "Every airport, with the best card applied."],
      ["hotels", "bed", "Hotels", "Live map, per-night price and card cashback."],
      ["trips", "ticket", "Trips", "Tickets, vouchers and itineraries together."]
    ]],
    ["Grow", "See your money clearly and grow it.", [
      ["wealth", "pie", "Wealth", "Spending, EMIs and net worth at a glance."],
      ["score", "gauge", "Credit score", "Your score with tips to raise it."],
      ["mint", "leaf", "Swipit Mint", "Fixed returns on your savings."],
      ["cash", "coin", "Swipit Cash", "Loans and EMIs, compared."]
    ]],
    ["Protect", "Stay safe and in control.", [
      ["security", "shield", "Security", "Biometrics, trusted devices and fraud alerts."],
      ["guard", "lock", "Token guard", "Alerts before a card token or consent expires."],
      ["garage", "car", "Garage", "Insurance, PUC and challans for your vehicles."],
      ["notes", "bell", "Alerts", "Dues, offers and weekly summaries."]
    ]],
    ["Ask and learn", "Help whenever you need it.", [
      ["assistant", "mic", "Swiype", "Ask by typing, talking or pointing your camera."],
      ["help", "help", "Help", "Answers and support."],
      ["blog", "spark", "Blog", "Guides on using cards well, and the founder’s story."]
    ]]
  ];

  var PATHS = {
    chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
    bag: "M5 8h14l-1 13H6zM9 8a3 3 0 016 0",
    gift: "M4 10h16v10H4zM2 7h20v3H2zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0",
    medal: "M8 3l4 7 4-7M12 21a6 6 0 100-12 6 6 0 000 12zM12 13v4",
    card: "M3 6h18v12H3zM3 10h18M7 15h4",
    scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10",
    bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
    house: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
    plane: "M2 16l20-8-6 14-4-6-6-2z",
    bed: "M3 18V6M3 14h18v4M7 14V9h6v5",
    ticket: "M3 7h18v4a2 2 0 000 4v4H3v-4a2 2 0 000-4zM14 7v12",
    pie: "M12 3v9h9M21 12a9 9 0 11-9-9",
    gauge: "M4 16a8 8 0 1116 0M12 16l4-5",
    leaf: "M5 19c0-9 6-14 15-14 0 9-5 15-14 15zM5 19l7-7",
    coin: "M12 21a9 9 0 100-18 9 9 0 000 18zM9 9h5a2 2 0 010 4h-4a2 2 0 000 4h5M12 6v2M12 16v2",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    lock: "M5 11h14v10H5zM8 11V8a4 4 0 018 0v3",
    car: "M5 16l1.5-6h11L19 16M3 16h18v3H3zM7 19v2M17 19v2",
    bell: "M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4",
    mic: "M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3",
    help: "M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9a2.5 2.5 0 114 2c-1 .6-1.5 1.2-1.5 2.5M12 17h.01"
  };
  var icon = function (n) { return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + (PATHS[n] || PATHS.spark) + '"/></svg>'; };

  function html() {
    var n = 0;
    return '<section class="w swc" id="swc" aria-labelledby="swcH"><div class="swc-h"><h2 id="swcH">What Swipit can do</h2><p class="mut">One app for your cards, payments, travel and savings. Tap anything to open it.</p></div>' +
      GROUPS.map(function (g) {
        return '<div class="swc-g"><div class="swc-gh"><h3>' + g[0] + '</h3><span class="mut">' + g[1] + '</span></div><div class="swc-grid">' +
          g[2].map(function (f) {
            return '<button type="button" class="swc-t" style="--i:' + (n++ % 6) + '" onclick="go(\'' + f[0] + '\')"><span class="swc-ic" aria-hidden="true">' + icon(f[1]) + '</span><span class="swc-tx"><b>' + f[2] + (f[4] ? ' <em>' + f[4] + '</em>' : "") + '</b><span>' + f[3] + '</span></span><span class="swc-ar" aria-hidden="true">›</span></button>';
          }).join("") + '</div></div>';
      }).join("") + '</section>';
  }

  var css = document.createElement("style");
  css.id = "swc-css";
  css.textContent =
    ".swc{margin-top:28px;margin-bottom:10px}" +
    ".swc-h h2{font:700 clamp(24px,4vw,34px)/1.1 Sora,system-ui,sans-serif;letter-spacing:-.03em;margin:0}" +
    ".swc-h p{margin:8px 0 18px;font-size:15px;max-width:52ch}" +
    ".swc-g{margin-top:18px}.swc-gh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}" +
    ".swc-gh h3{margin:0;font:700 16px Sora,system-ui}.swc-gh .mut{font-size:13px}" +
    ".swc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}" +
    ".swc-t{display:flex;align-items:center;gap:12px;text-align:left;width:100%;padding:14px;border-radius:18px;cursor:pointer;color:#f5f5f7;" +
    "background:rgba(22,22,28,.42);-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%);border:1px solid rgba(255,255,255,.12);" +
    "box-shadow:inset 0 1px 0 rgba(255,255,255,.14);transition:transform .25s cubic-bezier(.2,.8,.2,1),border-color .25s,background .25s;font:inherit}" +
    ".swc-t:hover{transform:translateY(-2px);border-color:rgba(255,255,255,.26);background:rgba(34,34,42,.55)}" +
    ".swc-t:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
    ".swc-ic{width:42px;height:42px;flex:none;border-radius:13px;display:grid;place-items:center;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.12)}" +
    ".swc-ic svg{width:21px;height:21px}" +
    ".swc-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.swc-tx b{font:600 14.5px system-ui}.swc-tx>span{font-size:12.5px;color:rgba(235,235,245,.66);line-height:1.35}" +
    ".swc-tx em{font:700 10px system-ui;font-style:normal;color:#000;background:#fff;border-radius:99px;padding:2px 7px;margin-left:4px;vertical-align:1px}" +
    ".swc-ar{font-size:22px;color:rgba(235,235,245,.4)}" +
    "@media(max-width:520px){.swc-grid{grid-template-columns:1fr}}" +
    /* Home: centre the labels and taglines under each feature */
    ".swc-h{text-align:center}.swc-h p{margin-left:auto;margin-right:auto}" +
    ".swc-gh{justify-content:center;flex-direction:column;align-items:center;gap:2px;text-align:center}" +
    "#app:has(#swc) .tile,#app:has(#swc) .tile b{text-align:center}" +
    "#app:has(#swc) .sxt{text-align:center}#app:has(#swc) .sxt .k{justify-content:center}";
  document.head.appendChild(css);

  function mount() {
    if ((location.hash || "#landing").slice(1) !== "home") return;
    var app = document.getElementById("app");
    if (!app || document.getElementById("swc")) return;
    var foot = app.querySelector(":scope > footer");
    if (foot) foot.insertAdjacentHTML("beforebegin", html()); else app.insertAdjacentHTML("beforeend", html());
  }
  var _fx = fx;
  fx = function () { _fx.apply(this, arguments); mount(); };
  mount();
})();
