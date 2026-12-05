/* Swipit · "How it works" + "Benefits" at the bottom of every feature page. */
(function () {
  "use strict";
  if (typeof fx !== "function") return;

  // page: [feature name, [how-it-works steps], [benefits: [title, text]]]
  var F = {
    compare: ["Compare your cards",
      ["Pick two to six cards. Search by bank, network or category, or add a card that isn’t listed.",
       "Enter what you spend each month on shopping, dining, travel, groceries, fuel, subscriptions and everything else.",
       "Swipit applies each card’s reward rates, caps, exclusions, milestones and fees (with 18% GST) to your spending.",
       "You get a score out of 100, the net yearly value of every card, charts and plain-language recommendations."],
      [["Know before you apply", "See what a card is really worth on your spending, not on the bank’s best-case example."],
       ["Spot money left on the table", "“You’re missing out” shows categories where another card would earn more."],
       ["Nothing hidden", "Every number can be traced to the method shown on the page."]]],
    advisor: ["Card advisor",
      ["Tell the advisor what you’re about to pay for and how much.",
       "It checks the reward rate of every card in your wallet for that category.",
       "It ranks your cards by the money each one puts back in your pocket."],
      [["Earn more on every payment", "Always swipe the card that rewards that purchase best."],
       ["No mental maths", "Reward rates, caps and categories are handled for you."],
       ["Works across all your cards", "One answer, whichever banks you use."]]],
    shop: ["Best card at checkout",
      ["Choose the store and enter the order amount.",
       "Swipit finds the card with the highest cashback for that store and any coupon or voucher that applies.",
       "Tap Checkout and choose how to pay: a linked card, another card, UPI or net banking."],
      [["Stack savings", "Card cashback plus coupons on the same order."],
       ["One place for every store", "No need to remember which card works best where."],
       ["See the saving before you pay", "The cashback is shown upfront, not after the statement."]]],
    cards: ["Your cards",
      ["Your linked cards appear in one wallet with balance, limit and due date.",
       "Tap a card to flip it and see its details and reward rates.",
       "Use the controls to freeze a card or set limits whenever you need."],
      [["Everything in one view", "Balances, limits and due dates across banks."],
       ["Stay in control", "Freeze a card in a tap if something looks wrong."],
       ["Better decisions", "Reward rates sit right next to each card."]]],
    rewards: ["Rewards",
      ["Every payment through Swipit earns coins.",
       "Spin the wheel daily and reveal scratch cards for extra coins and vouchers.",
       "Spend coins in the Swipit store or redeem vouchers."],
      [["Rewards on top of your card’s", "Coins are extra to your bank’s own cashback or points."],
       ["Something every day", "Daily spins keep the rewards coming."],
       ["Easy to use", "Coins work like cash in the store."]]],
    loyalty: ["Loyalty and points",
      ["Swipit gathers the points and miles from each of your cards.",
       "It converts them into an estimated rupee value using each programme’s redemption rate.",
       "You see which points are worth the most and when they expire."],
      [["Know what points are worth", "Thousands of points means little until you see the rupee value."],
       ["Never lose points", "Expiry reminders before points lapse."],
       ["Redeem smarter", "Use the points with the best value first."]]],
    store: ["Swipit store",
      ["Browse products and add them to your cart.",
       "Pay with coins, money, or a mix of both.",
       "Track your order from confirmation to delivery."],
      [["Your coins have real value", "Turn the coins you earn into products."],
       ["Flexible payment", "Mix coins and money on any order."],
       ["Clear tracking", "Every step of the order is shown on a timeline."]]],
    bills: ["Credit card bills",
      ["All your card due dates and amounts appear on one dashboard.",
       "Choose to pay the full amount, the minimum, or a custom amount.",
       "Pick how to pay, confirm, and get an instant receipt and coins."],
      [["Never miss a due date", "Reminders and an interest-free-days countdown."],
       ["Avoid interest and late fees", "Paying in full on time keeps your money yours."],
       ["One place for every card", "No need to log in to each bank."]]],
    upi: ["Scan and pay",
      ["Scan a QR code or enter a phone number or UPI ID.",
       "Enter the amount and approve with your UPI PIN.",
       "Split bills with friends and search your full history any time."],
      [["Instant transfers", "Money moves in seconds, any time of day."],
       ["Split without awkwardness", "Send split requests in a tap."],
       ["Everything searchable", "Find any payment by name or type."]]],
    recharge: ["Recharges and utility bills",
      ["Choose the biller: electricity, water, gas, DTH, mobile or FASTag.",
       "Swipit fetches the amount due for you.",
       "Choose how to pay and confirm; coins are added to your account."],
      [["No missed bills", "Amounts are fetched automatically."],
       ["Earn while you pay", "Coins on every bill payment."],
       ["All billers together", "One place instead of many apps."]]],
    rent: ["Rent and fees",
      ["Add your landlord or institution as a payee.",
       "Enter the amount; the fee and GST are shown before you pay.",
       "Pay by card, UPI or net banking and earn coins."],
      [["Use your card for rent", "Counts towards card milestones and rewards."],
       ["Extra days to pay", "Your card’s interest-free period gives you breathing room."],
       ["No surprises", "Fees are shown upfront, before you confirm."]]],
    flights: ["Flights",
      ["Search any route, domestic or international, one-way or return.",
       "Sort by cheapest or fastest; every fare shows the best card to use.",
       "Book and choose how to pay; your ticket appears in Trips."],
      [["Save on every booking", "The card with the highest travel rewards is applied."],
       ["Every airport", "Search the whole world from one place."],
       ["Your trips together", "Bookings are saved in Trips automatically."]]],
    hotels: ["Hotels",
      ["Choose a country, state and city.",
       "See hotels on a live map with the price per night and the card cashback.",
       "Book, choose how to pay, and find the stay in Trips."],
      [["See where you’ll stay", "Map and street view before you book."],
       ["Know the real price", "Cashback shown next to every rate."],
       ["Simple booking", "A few taps from search to confirmation."]]],
    trips: ["Trips",
      ["Every flight and hotel you book through Swipit appears here.",
       "See booking IDs, dates and amounts at a glance.",
       "Cancel a booking and track the refund."],
      [["Everything in one place", "No hunting through emails for tickets."],
       ["Quick changes", "Cancel in a tap if plans change."],
       ["Clear refunds", "Know when the money comes back."]]],
    wealth: ["Wealth",
      ["Swipit gathers your card spending, EMIs and balances.",
       "It shows your spending by category and your net worth.",
       "Set budgets and watch your progress through the month."],
      [["See the full picture", "All your money on one screen."],
       ["Spend with intent", "Budgets warn you before you overspend."],
       ["Track progress", "Watch your net worth grow over time."]]],
    money: ["Money",
      ["Link your accounts and investments.",
       "Swipit shows your net worth, fund holdings and category budgets.",
       "A monthly report explains where your money went."],
      [["One financial picture", "Bank, cards and investments together."],
       ["Budgets that work", "Category limits with clear progress."],
       ["Monthly insights", "Understand your spending patterns."]]],
    score: ["Credit score",
      ["Check your credit score; it doesn’t affect the score itself.",
       "See the four factors that make up your score and your 12-month trend.",
       "Follow personalised tips to raise it."],
      [["Better loan and card offers", "A higher score unlocks better terms."],
       ["Know what moves the score", "Each factor is explained plainly."],
       ["Catch problems early", "Alerts when something changes."]]],
    mint: ["Swipit Mint",
      ["Pick a 6, 12 or 24-month plan.",
       "See the projected payout on a chart before you invest.",
       "Your money grows at a fixed rate until maturity."],
      [["Predictable returns", "A fixed rate, known upfront."],
       ["Clear payouts", "See exactly what you’ll receive and when."],
       ["Flexible", "Withdrawal options if you need the money early."]]],
    cash: ["Swipit Cash",
      ["Choose a personal loan, Swipit Flash, or a loan against mutual funds.",
       "Use the sliders to set the amount and tenure; the EMI and interest update instantly.",
       "Run a soft eligibility check that doesn’t affect your credit score."],
      [["Know the cost first", "EMI, interest and total shown before you apply."],
       ["No paperwork", "Paperless KYC from your phone."],
       ["Score-safe", "Checking eligibility won’t lower your score."]]],
    security: ["Security",
      ["Turn on biometric login and manage your trusted devices.",
       "Get live alerts for any suspicious activity.",
       "Switch protections on or off for each card."],
      [["Peace of mind", "You’re told the moment something looks wrong."],
       ["Control per card", "Turn online, international or contactless use on or off."],
       ["Only your devices", "Remove a lost phone in a tap."]]],
    guard: ["Token guard",
      ["Swipit tracks where your cards are saved as tokens and which consents you’ve given.",
       "It alerts you before a token or consent expires.",
       "Renew or remove it in a tap."],
      [["No failed payments", "Renew saved cards before they stop working."],
       ["Stay in control", "See every merchant that holds your card."],
       ["Safer cards", "Remove tokens you no longer use."]]],
    garage: ["Garage",
      ["Add your vehicles once.",
       "Swipit tracks insurance, pollution certificate and RC expiry dates.",
       "Look up and pay challans and recharge FASTag from the same page."],
      [["No expired documents", "Reminders before renewals are due."],
       ["Avoid fines", "Find and clear challans early."],
       ["Every vehicle in one place", "Cars and bikes together."]]],
    notes: ["Alerts",
      ["Dues, offers and bookings arrive as grouped notifications.",
       "A weekly summary shows your spending on a chart.",
       "Share your referral code from here."],
      [["Never miss what matters", "Due dates and confirmations in one feed."],
       ["Weekly clarity", "A short summary instead of long statements."],
       ["Less noise", "Grouped alerts, not a flood."]]],
    alerts: ["Alerts",
      ["Dues, offers and bookings arrive as grouped notifications.",
       "A weekly summary shows your spending on a chart.",
       "Turn alerts on or off to suit you."],
      [["Never miss what matters", "Due dates and confirmations in one feed."],
       ["Weekly clarity", "A short summary instead of long statements."],
       ["Less noise", "Grouped alerts, not a flood."]]],
    assistant: ["Swiype assistant",
      ["Ask a question by typing, speaking or pointing your camera.",
       "Swiype looks at your cards, bills and spending to answer.",
       "It can take you straight to the right page or action."],
      [["Answers in seconds", "No digging through menus."],
       ["Hands-free", "Talk to it when typing is inconvenient."],
       ["Knows your setup", "Answers based on your own cards."]]]
  };

  var css = document.createElement("style");
  css.id = "fhw-css";
  css.textContent =
    ".fhw{margin-top:34px;margin-bottom:8px}.fhw-in{display:grid;grid-template-columns:1.1fr 1fr;gap:14px}" +
    "@media(max-width:820px){.fhw-in{grid-template-columns:1fr}}" +
    ".fhw-c{padding:20px;border-radius:22px;background:rgba(22,22,28,.46);-webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.14);color:#f5f5f7}" +
    ".fhw h2{font:700 clamp(20px,3vw,26px)/1.15 Sora,system-ui;letter-spacing:-.02em;margin:0 0 4px}.fhw .fhw-s{font-size:13px;color:rgba(235,235,245,.6);margin:0 0 14px}" +
    ".fhw ol{list-style:none;margin:0;padding:0;counter-reset:s}.fhw ol li{counter-increment:s;position:relative;padding:0 0 16px 44px;font-size:14.5px;line-height:1.45;color:rgba(245,245,247,.9)}" +
    ".fhw ol li::before{content:counter(s);position:absolute;left:0;top:-2px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:700 13px system-ui;background:#fff;color:#000}" +
    ".fhw ol li:not(:last-child)::after{content:\"\";position:absolute;left:14.5px;top:32px;bottom:2px;width:1px;background:rgba(255,255,255,.2)}" +
    ".fhw ul{list-style:none;margin:0;padding:0;display:grid;gap:12px}.fhw ul li{display:flex;gap:12px;align-items:flex-start}" +
    ".fhw-k{width:26px;height:26px;flex:none;border-radius:8px;display:grid;place-items:center;background:rgba(61,220,151,.16);color:#3ddc97}" +
    ".fhw ul b{display:block;font:600 14.5px system-ui;margin-bottom:2px}.fhw ul span{font-size:13px;color:rgba(235,235,245,.66);line-height:1.4}";
  document.head.appendChild(css);

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var tick = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';

  function mount() {
    var page = (location.hash || "#landing").slice(1).split(/[?&/]/)[0], f = F[page];
    var app = document.getElementById("app");
    if (!f || !app || document.getElementById("fhw")) return;
    var html = '<section class="w fhw" id="fhw" aria-label="How ' + esc(f[0]) + ' works and its benefits"><div class="fhw-in">' +
      '<div class="fhw-c"><h2>How it works</h2><p class="fhw-s">' + esc(f[0]) + ', step by step</p><ol>' + f[1].map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ol></div>' +
      '<div class="fhw-c"><h2>Benefits</h2><p class="fhw-s">What you get from ' + esc(f[0]) + '</p><ul>' + f[2].map(function (b) { return '<li><span class="fhw-k" aria-hidden="true">' + tick + '</span><div><b>' + esc(b[0]) + '</b><span>' + esc(b[1]) + '</span></div></li>'; }).join("") + '</ul></div>' +
      '</div></section>';
    var foot = app.querySelector(":scope > footer");
    if (foot) foot.insertAdjacentHTML("beforebegin", html); else app.insertAdjacentHTML("beforeend", html);
  }
  var _fx = fx;
  fx = function () { _fx.apply(this, arguments); mount(); };
  window.SWIPIT_FEATURES = F;
  mount();
})();
