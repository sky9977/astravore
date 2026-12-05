/* Swipit · Blog: the founder and short guides on getting more from your cards. */
(function () {
  "use strict";
  if (typeof P === "undefined" || typeof fx !== "function") return;

  var RBI_MD = ["Reserve Bank of India — Master Direction on Credit Card and Debit Card (Issuance and Conduct), 2022", "https://www.rbi.org.in"];
  var MITC = ["Card issuers’ published Most Important Terms and Conditions (MITC) and schedules of charges", ""];
  var AUTHOR = "Swipit Team";
  // [category, tag, title, read time, photo, sources, paragraphs]
  var POSTS = [
    ["card", "Guide", "Which card should you swipe? A 30-second rule", "4 min read", "p1", [MITC],
      ["Every card rewards some categories more than others. A card that returns 5% on dining may return only 1% on fuel.",
       "Before a big payment, check three things: the reward rate for that category, whether a monthly cap has already been reached, and whether the category is excluded altogether (rent, fuel and wallet loads often are).",
       "Swipit’s best-card engine does this check for you on every payment, and the Compare page shows the result over a whole year of your spending."]],
    ["card", "Explainer", "What is a reward point really worth?", "3 min read", "p2", [MITC],
      ["Points are not rupees. One point can be worth 20 paise on one card and a full rupee on another, depending on how you redeem it.",
       "Flights and hotel transfers usually give the best value; vouchers and statement credit are often lower.",
       "Swipit converts points into an estimated rupee value so you can compare cards fairly."]],
    ["card", "Fees", "When is an annual fee worth paying?", "3 min read", "p3", [MITC, ["GST on financial services: 18% (Central Board of Indirect Taxes and Customs)", "https://www.cbic.gov.in"]],
      ["A fee is worth paying when the rewards and benefits you actually use are worth more than the fee plus 18% GST.",
       "Many cards waive the fee if you spend above a set amount in a year. Check whether your normal spending already gets you there.",
       "The Compare page shows each card’s fee next to the value it returns on your spending, so you can see if it pays for itself."]],
    ["card", "Travel", "Lounge access, forex markup and travel cards", "4 min read", "p4", [MITC],
      ["Travel cards often include airport lounge visits, but many now require a minimum spend each quarter to unlock them.",
       "On foreign spending, the forex markup (often 2% to 3.5%) can cancel out your rewards. A low-markup card can save more than a high reward rate.",
       "If you travel rarely, a cashback card may serve you better than a premium travel card."]],
    ["card", "Choosing", "How many credit cards should you have?", "3 min read", "p5", [["Swipit analysis of published card terms", ""]],
      ["For most people, two or three cards are enough: one for everyday spending, one for your biggest category (such as online shopping or travel), and perhaps one lifetime-free card as a backup.",
       "Each extra card adds a due date to track and, often, an annual fee. More cards only help if each one earns more in its own category than the card you already have.",
       "Use Compare to check whether a new card would actually add value on your spending before you apply."]],
    ["card", "Safety", "Keep your card safe from fraud", "3 min read", "p6", [["Reserve Bank of India — BE(A)WARE booklet on common fraud methods", "https://www.rbi.org.in"], ["Reserve Bank of India — Customer protection: limiting liability in unauthorised electronic transactions (2017)", "https://www.rbi.org.in"]],
      ["Never share your OTP, CVV, PIN or full card number on a call, message or link, even if the caller says they are from your bank. Banks never ask for these.",
       "Turn off international and online use on cards you don’t use for those, and set per-transaction limits.",
       "Check every alert. If you see a payment you didn’t make, block the card in your bank’s app straight away and report it; reporting quickly limits your liability."]],
    ["money", "Credit cards", "Pay your bill in full: the interest trap", "3 min read", "p7", [RBI_MD, MITC],
      ["Card interest in India is often 3% to 3.75% a month, which is roughly 36% to 45% a year. Very few investments earn that much, so carrying a balance almost always costs more than it saves.",
       "If you pay only part of the bill, most cards also charge interest on new purchases from the day you make them, until the whole balance is cleared.",
       "Set up an automatic payment for the full amount, or at least a reminder a few days before the due date. Swipit’s Bills page shows every due date in one place."]],
    ["money", "Credit cards", "Why the minimum due is not a payment plan", "3 min read", "p8", [RBI_MD, MITC],
      ["The minimum due is usually only about 5% of your balance. Paying it avoids a late fee, but interest keeps running on everything else.",
       "At that pace a large balance can take years to clear and cost far more than you borrowed.",
       "If you can’t pay in full, pay as much as you can, stop using the card until it is cleared, and compare the cost of a lower-interest personal loan to repay it."]],
    ["money", "Credit score", "What really moves your credit score", "4 min read", "p9", [["TransUnion CIBIL — factors that affect your credit score", "https://www.cibil.com"]],
      ["Paying on time matters most. Even one missed payment can pull your score down for a long time.",
       "Keep your usage low: try to use less than 30% of your total credit limit. A higher limit with the same spending lowers this ratio.",
       "Older accounts help, so think twice before closing your oldest card. Avoid applying for many cards or loans in a short time, since each application is checked.",
       "Swipit’s Credit score page shows these factors and tips for your own score."]],
    ["money", "Saving", "Build an emergency fund first", "3 min read", "p10", [["Reserve Bank of India — Financial Education resources", "https://rbi.org.in/FinancialEducation/"]],
      ["Before investing or chasing rewards, keep three to six months of essential expenses somewhere safe and easy to reach, such as a savings account or a liquid fund.",
       "This stops one surprise bill, such as a medical cost or a job gap, from turning into credit card debt at 40% a year.",
       "Build it slowly: set aside a fixed amount on the day your salary arrives, before you spend."]],
    ["money", "Budgeting", "A simple budget: the 50/30/20 rule", "3 min read", "p11", [["Elizabeth Warren and Amelia Warren Tyagi — All Your Worth (2005), where the 50/30/20 rule was popularised", ""]],
      ["Split your take-home pay into three parts: about 50% for needs (rent, bills, groceries, EMIs), 30% for wants (eating out, shopping, travel) and 20% for saving and investing.",
       "The exact numbers matter less than having a plan. Adjust them to your city and stage of life.",
       "Swipit’s Wealth page groups your spending by category so you can see how close you are."]],
    ["money", "EMIs", "Card EMIs and “no-cost” EMI: check the real cost", "3 min read", "p12", [RBI_MD, ["GST on financial services: 18% (Central Board of Indirect Taxes and Customs)", "https://www.cbic.gov.in"]],
      ["Turning a purchase into an EMI usually adds interest, a processing fee and 18% GST on both. Add these up to see the real cost.",
       "With a “no-cost” EMI, the interest is often offset by a discount, but the processing fee and the GST on the interest may still apply.",
       "An EMI also blocks part of your credit limit until it is paid off, which can raise your usage ratio."]]
  ];
  var CATS = [["all", "All"], ["card", "Card advice"], ["money", "Financial advice"]];
  var filt = "all";
  // The order changes every day, so a different post leads the blog each day.
  function today() { var d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
  function rotated() { var n = POSTS.length, k = today() % n; return POSTS.slice(k).concat(POSTS.slice(0, k)); }

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var css = document.createElement("style");
  css.id = "blog-css";
  css.textContent =
    ".bl-g{background:rgba(22,22,28,.5);-webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.14);border-radius:26px;color:#f5f5f7}" +
    "body.blpage{background:#000}.bl-bgimg{position:fixed;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.82) 45%,#000),url('/media/blog/bg.jpg') center/cover no-repeat;pointer-events:none}" +
    ".bl-wrap{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:28px;align-items:start;margin-top:8px}" +
    "@media(max-width:900px){.bl-wrap{grid-template-columns:1fr}.bl-side{order:-1}}" +
    ".bl-side{position:sticky;top:90px;padding:16px}@media(max-width:900px){.bl-side{position:static}}" +
    ".bl-ph{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:1/1;background:#111}" +
    ".bl-ph img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block}" +
    "@media(max-width:900px){.bl-ph{aspect-ratio:4/3}}" +
    ".bl-k{font:700 11px system-ui;letter-spacing:.12em;text-transform:uppercase;color:rgba(235,235,245,.6)}" +
    ".bl-side h2{font:700 26px/1.1 Sora,system-ui;letter-spacing:-.02em;margin:14px 0 2px}" +
    ".bl-role{font:600 14.5px system-ui;color:rgba(245,245,247,.85);margin:0 0 12px}" +
    ".bl-sch{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);margin-bottom:12px}" +
    ".bl-sch img{width:40px;height:40px;border-radius:9px;background:#f4f4f4;object-fit:contain;padding:3px;flex:none}" +
    ".bl-sch b{display:block;font:600 13.5px system-ui}.bl-sch span{font-size:12px;color:rgba(235,235,245,.62)}" +
    ".bl-q{font:400 14px/1.55 system-ui;color:rgba(245,245,247,.86);margin:0 0 8px}" +
    ".bl-sig{font:600 13px system-ui;color:rgba(235,235,245,.7)}" +
    ".bl-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px}.bl-tabs button{border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.35);color:#fff;padding:8px 14px;font:600 13px system-ui;cursor:pointer}" +
    ".bl-tabs button[aria-pressed=true]{background:#fff;color:#000}.bl-tabs button:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
    ".bl-list{list-style:none;margin:0;padding:0}" +
    ".bl-row{border-bottom:1px solid rgba(255,255,255,.14)}" +
    ".bl-row summary{display:grid;grid-template-columns:200px minmax(0,1fr);gap:20px;align-items:center;padding:20px 0;cursor:pointer;list-style:none;color:#f5f5f7}" +
    ".bl-row summary::-webkit-details-marker{display:none}.bl-row summary:focus-visible{outline:2px solid #fff;outline-offset:4px;border-radius:12px}" +
    ".bl-img{aspect-ratio:3/2;border-radius:14px;overflow:hidden;background:#111}.bl-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.8,.2,1)}" +
    ".bl-row summary:hover .bl-img img{transform:scale(1.05)}" +
    ".bl-row .bl-t{font:700 20px/1.25 Sora,system-ui;letter-spacing:-.01em;margin:6px 0 6px}" +
    ".bl-ex{font-size:14px;line-height:1.5;color:rgba(245,245,247,.75);margin:0 0 8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    ".bl-row[open] .bl-ex{display:none}" +
    ".bl-by{font-size:12.5px;color:rgba(235,235,245,.6)}.bl-by b{color:#fff;font-weight:600}" +
    ".bl-body{padding:0 0 22px 220px}.bl-body p{font-size:15px;line-height:1.6;color:rgba(245,245,247,.88);margin:0 0 10px;max-width:68ch}" +
    ".bl-src{margin-top:12px;padding-top:10px;border-top:1px dashed rgba(255,255,255,.16);font-size:12.5px;color:rgba(235,235,245,.65)}.bl-src ul{margin:4px 0 0;padding-left:18px}.bl-src a{color:#fff;text-underline-offset:3px}" +
    ".bl-first summary{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}.bl-first .bl-t{font-size:clamp(22px,3vw,30px)}.bl-first .bl-body{padding-left:0}" +
    ".bl-pick{display:inline-block;font:700 10.5px system-ui;letter-spacing:.08em;text-transform:uppercase;background:#fff;color:#000;border-radius:99px;padding:3px 9px;margin-right:8px}" +
    "@media(max-width:640px){.bl-row summary,.bl-first summary{grid-template-columns:110px minmax(0,1fr);gap:14px;padding:16px 0}.bl-row .bl-t{font-size:16.5px}.bl-first .bl-t{font-size:19px}.bl-ex{display:none}.bl-body{padding-left:0}}" +
    ".bl-note{font-size:12px;color:rgba(235,235,245,.55);margin:16px 2px 0}";
  document.head.appendChild(css);

  function src(list) {
    return '<div class="bl-src"><b>Sources</b><ul>' + list.map(function (x) {
      return "<li>" + (x[1] ? '<a href="' + esc(x[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(x[0]) + "</a>" : esc(x[0])) + "</li>";
    }).join("") + '</ul><div style="margin-top:6px">Photo: Pexels (free licence).</div></div>';
  }
  function postsHtml() {
    var list = rotated().filter(function (p) { return filt === "all" || p[0] === filt; });
    return list.map(function (p, i) {
      var first = i === 0 && filt === "all";
      return '<li><details class="bl-row' + (first ? " bl-first" : "") + '"><summary>' +
        '<div class="bl-img"><img src="/media/blog/' + p[4] + '.jpg" alt="" loading="lazy" width="640" height="427"></div>' +
        '<div><span class="bl-k">' + (first ? '<span class="bl-pick">Today’s pick</span>' : "") + (p[0] === "card" ? "Card advice" : "Financial advice") + ' · ' + esc(p[1]) + '</span>' +
        '<div class="bl-t">' + esc(p[2]) + '</div><p class="bl-ex">' + esc(p[6][0]) + '</p>' +
        '<div class="bl-by">By <b>' + AUTHOR + '</b> · ' + esc(p[3]) + '</div></div></summary>' +
        '<div class="bl-body">' + p[6].map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + src(p[5]) + '</div></details></li>';
    }).join("");
  }
  window.blogFilter = function (c) {
    filt = c;
    var ps = document.getElementById("blPosts"); if (ps) ps.innerHTML = postsHtml();
    document.querySelectorAll(".bl-tabs button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.c === c)); });
  };

  P.blog = function () {
    return '<div class="bl-bgimg" aria-hidden="true"></div>' + (typeof T === "function" ? T("Blog", "Card and money advice, and the story behind Swipit.") : "<h1>Blog</h1>") +
      '<div class="w"><div class="bl-wrap">' +
      '<div class="bl-main"><div class="bl-tabs" role="group" aria-label="Filter posts">' +
        CATS.map(function (c) { return '<button type="button" data-c="' + c[0] + '" aria-pressed="' + (filt === c[0]) + '" onclick="blogFilter(\'' + c[0] + '\')">' + c[1] + '</button>'; }).join("") +
      '</div><ul class="bl-list" id="blPosts">' + postsHtml() + '</ul>' +
      '<p class="bl-note">Written by the Swipit team from the sources listed under each post. A new post leads the blog every day. This is general information to help you understand cards and money, not personalised financial advice; check the latest terms with your bank.</p></div>' +
      '<aside class="bl-g bl-side" aria-labelledby="blFounder">' +
        '<div class="bl-ph"><img src="/media/blog/founder.jpg" alt="Shivam Kumar, founder of Swipit" loading="lazy" width="507" height="900"></div>' +
        '<h2 id="blFounder">Shivam Kumar</h2><p class="bl-role">Founder of Swipit</p>' +
        '<div class="bl-sch"><img src="/media/blog/nst-logo.png" alt="Newton School of Technology logo" width="40" height="40"><div><b>Newton School of Technology</b><span>First-year B.Tech student</span></div></div>' +
        '<p class="bl-q">I started Swipit with a simple question I kept asking at checkout: which card should I use for this? Most of us carry more than one card, yet we leave rewards, cashback and benefits unused because comparing them is hard.</p>' +
        '<p class="bl-q">Swipit puts your cards, bills, payments, travel and savings in one place, and helps you pick the card that earns the most on every payment.</p>' +
        '<div class="bl-sig">— Shivam Kumar, Founder of Swipit</div>' +
      '</aside></div></div>';
  };
  // "Blog" in the top bar, right after Rewards
  function navLink() {
    var nav = document.getElementById("nav");
    if (!nav || nav.querySelector('a[data-p="blog"]')) return;
    var r = nav.querySelector('a[data-p="rewards"]');
    if (!r) return;
    var a = document.createElement("a");
    a.className = r.className; a.dataset.p = "blog"; a.href = "#blog"; a.textContent = "Blog";
    a.addEventListener("click", function (e) { e.preventDefault(); go("blog"); });
    r.insertAdjacentElement("afterend", a);
    a.classList.toggle("on", (location.hash || "").slice(1) === "blog");
  }
  navLink();
  var _fx = fx;
  fx = function () { _fx.apply(this, arguments); navLink(); };
  if ((location.hash || "").slice(1) === "blog" && typeof route === "function") route();
})();
