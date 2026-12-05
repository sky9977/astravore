// Card catalog and merchant offers used by the best-card engine.
//
// Reward rates are APPROXIMATE effective value-back percentages (cashback, or
// points converted at a typical redemption value). Issuers change these often,
// so treat them as estimates and review them regularly.
//
// skin: which of the four card visuals in the frontend to use (amex | inf | vis | ico).

import { CARDS } from "./cards.mjs";

export const CATEGORIES = ["flight", "hotel", "shop", "dine", "fuel", "bills", "grocery", "other"];

export const CATALOG = [
  { id: "hdfc-infinia", issuer: "HDFC Bank", name: "Infinia Metal", network: "visa", skin: "inf", fee: 12500,
    rates: { flight: 10, hotel: 10, shop: 3.3, dine: 3.3, fuel: 0, bills: 3.3, grocery: 3.3, other: 3.3 },
    merchant: {}, perks: ["Unlimited lounge access", "Up to 5X points via SmartBuy", "2% forex markup"] },
  { id: "hdfc-regalia-gold", issuer: "HDFC Bank", name: "Regalia Gold", network: "mc", skin: "inf", fee: 2500,
    rates: { flight: 5, hotel: 5, shop: 2.7, dine: 2.7, fuel: 0, bills: 1.3, grocery: 2.7, other: 1.3 },
    merchant: { Myntra: 6.7, Nykaa: 6.7 }, perks: ["Domestic and international lounges", "5X on partner brands"] },
  { id: "hdfc-millennia", issuer: "HDFC Bank", name: "Millennia", network: "mc", skin: "inf", fee: 1000,
    rates: { flight: 1, hotel: 1, shop: 1, dine: 1, fuel: 0, bills: 1, grocery: 1, other: 1 },
    merchant: { Amazon: 5, Flipkart: 5, Myntra: 5, Swiggy: 5, Zomato: 5, BookMyShow: 5, Ajio: 5 },
    perks: ["5% on 10 partner merchants", "1% everywhere else"] },
  { id: "hdfc-swiggy", issuer: "HDFC Bank", name: "Swiggy", network: "mc", skin: "inf", fee: 500,
    rates: { flight: 5, hotel: 5, shop: 5, dine: 5, fuel: 0, bills: 1, grocery: 1, other: 1 },
    merchant: { Swiggy: 10 }, perks: ["10% on Swiggy", "5% on online spends"] },
  { id: "sbi-cashback", issuer: "SBI Card", name: "Cashback", network: "visa", skin: "vis", fee: 999,
    rates: { flight: 5, hotel: 5, shop: 5, dine: 5, fuel: 0, bills: 0, grocery: 1, other: 1 },
    merchant: {}, perks: ["5% on all online spends", "1% offline"] },
  { id: "sbi-elite", issuer: "SBI Card", name: "Elite", network: "visa", skin: "vis", fee: 4999,
    rates: { flight: 1, hotel: 1, shop: 1, dine: 2.5, fuel: 0, bills: 1, grocery: 2.5, other: 1 },
    merchant: {}, perks: ["Free movie tickets monthly", "Domestic lounge access"] },
  { id: "sbi-simplyclick", issuer: "SBI Card", name: "SimplyCLICK", network: "visa", skin: "vis", fee: 499,
    rates: { flight: 1.25, hotel: 1.25, shop: 1.25, dine: 1.25, fuel: 0, bills: 0.25, grocery: 0.25, other: 0.25 },
    merchant: { Amazon: 2.5, BookMyShow: 2.5, Myntra: 2.5, Swiggy: 2.5, Nykaa: 2.5 }, perks: ["10X on partner sites", "5X online"] },
  { id: "icici-amazon-pay", issuer: "ICICI Bank", name: "Amazon Pay", network: "visa", skin: "ico", fee: 0,
    rates: { flight: 2, hotel: 2, shop: 1, dine: 1, fuel: 0, bills: 2, grocery: 1, other: 1 },
    merchant: { Amazon: 5 }, perks: ["5% on Amazon for Prime members", "Lifetime free"] },
  { id: "icici-emeralde-private", issuer: "ICICI Bank", name: "Emeralde Private Metal", network: "mc", skin: "ico", fee: 12499,
    rates: { flight: 3, hotel: 3, shop: 3, dine: 3, fuel: 0, bills: 1.5, grocery: 3, other: 3 },
    merchant: {}, perks: ["Unlimited lounges", "Golf and concierge"] },
  { id: "icici-sapphiro", issuer: "ICICI Bank", name: "Sapphiro", network: "visa", skin: "ico", fee: 6500,
    rates: { flight: 2, hotel: 2, shop: 2, dine: 2, fuel: 0, bills: 1, grocery: 2, other: 1 },
    merchant: {}, perks: ["Lounge access", "Movie offers"] },
  { id: "axis-atlas", issuer: "Axis Bank", name: "Atlas", network: "visa", skin: "vis", fee: 5000,
    rates: { flight: 10, hotel: 10, shop: 4, dine: 4, fuel: 0, bills: 0, grocery: 4, other: 4 },
    merchant: {}, perks: ["Travel EDGE miles", "Airline and hotel transfer partners"] },
  { id: "axis-ace", issuer: "Axis Bank", name: "ACE", network: "visa", skin: "vis", fee: 499,
    rates: { flight: 1.5, hotel: 1.5, shop: 1.5, dine: 1.5, fuel: 0, bills: 5, grocery: 1.5, other: 1.5 },
    merchant: { Swiggy: 4, Zomato: 4 }, perks: ["5% on bills via Google Pay", "4% on Swiggy and Zomato"] },
  { id: "axis-flipkart", issuer: "Axis Bank", name: "Flipkart", network: "mc", skin: "vis", fee: 500,
    rates: { flight: 1, hotel: 1, shop: 1, dine: 1, fuel: 0, bills: 1, grocery: 1, other: 1 },
    merchant: { Flipkart: 5, Myntra: 7.5, Swiggy: 4 }, perks: ["5% on Flipkart", "7.5% on Myntra"] },
  { id: "amex-platinum-travel", issuer: "American Express", name: "Platinum Travel", network: "amex", skin: "amex", fee: 5000,
    rates: { flight: 4, hotel: 4, shop: 1.5, dine: 1.5, fuel: 0, bills: 0.5, grocery: 1.5, other: 1.5 },
    merchant: {}, perks: ["Milestone travel vouchers", "Taj stay vouchers at ₹4 lakh spend"] },
  { id: "amex-mrcc", issuer: "American Express", name: "Membership Rewards", network: "amex", skin: "amex", fee: 1500,
    rates: { flight: 2, hotel: 2, shop: 2, dine: 2, fuel: 0, bills: 0.5, grocery: 2, other: 2 },
    merchant: {}, perks: ["Monthly 1,000 bonus points", "18 and 24 karat gold collection"] },
  { id: "idfc-first-wealth", issuer: "IDFC FIRST Bank", name: "Wealth", network: "visa", skin: "ico", fee: 0,
    rates: { flight: 1.5, hotel: 1.5, shop: 1.5, dine: 1.5, fuel: 0, bills: 0.5, grocery: 1.5, other: 1.5 },
    merchant: {}, perks: ["Lifetime free", "1.5% forex markup", "Points never expire"] },
];

// Cards that exist in the full card database (cards.mjs) but not in the list
// above are added here, so they can be saved to a wallet and used by the
// best-card engine. Their rates come straight from cards.mjs.
for (const c of CARDS) {
  if (CATALOG.some((x) => x.id === c.id)) continue;
  const R = c.rates;
  CATALOG.push({
    id: c.id, issuer: c.issuer, name: c.name, network: c.network, skin: c.skin, fee: c.fees.annual,
    rates: { flight: R.travel.r, hotel: R.travel.r, shop: R.shopOnline.r, dine: Math.round(((R.dineOnline.r + R.dineOffline.r) / 2) * 100) / 100,
             fuel: 0, bills: R.subs.r, grocery: R.grocery.r, other: R.other.r },
    merchant: {}, perks: [c.rewards.earnText.split(". ")[0], c.lounge.note, `${c.forex}% forex markup`].filter(Boolean).slice(0, 3),
  });
}

// Sample merchant offers. Replace with a live offers feed before launch.
export const OFFERS = [
  { id: "amz-hdfc", merchant: "Amazon", title: "10% instant discount with HDFC Bank cards", code: null, issuer: "HDFC Bank", network: null, pct: 10, max: 1500, minSpend: 5000 },
  { id: "amz-gen", merchant: "Amazon", title: "Extra 10% off", code: "AMZ10", issuer: null, network: null, pct: 10, max: 750, minSpend: 1000 },
  { id: "fk-axis", merchant: "Flipkart", title: "10% off with Axis Bank cards", code: null, issuer: "Axis Bank", network: null, pct: 10, max: 1250, minSpend: 4000 },
  { id: "fk-gen", merchant: "Flipkart", title: "₹500 off on ₹3,000", code: "FKBIG", issuer: null, network: null, flat: 500, minSpend: 3000 },
  { id: "myn-gen", merchant: "Myntra", title: "Flat 20% off", code: "MYN20", issuer: null, network: null, pct: 20, max: 400, minSpend: 999 },
  { id: "myn-icici", merchant: "Myntra", title: "10% off with ICICI Bank cards", code: null, issuer: "ICICI Bank", network: null, pct: 10, max: 1000, minSpend: 2999 },
  { id: "ajio-gen", merchant: "Ajio", title: "Extra 15% off", code: "AJIO15", issuer: null, network: null, pct: 15, max: 300, minSpend: 1499 },
  { id: "nyk-gen", merchant: "Nykaa", title: "15% off beauty", code: "NYK15", issuer: null, network: null, pct: 15, max: 250, minSpend: 999 },
  { id: "swg-gen", merchant: "Swiggy", title: "60% off up to ₹120", code: "SWG60", issuer: null, network: null, pct: 60, max: 120, minSpend: 199 },
  { id: "zom-gen", merchant: "Zomato", title: "50% off up to ₹100", code: "ZOM50", issuer: null, network: null, pct: 50, max: 100, minSpend: 159 },
  { id: "mmt-sbi", merchant: "MakeMyTrip", title: "12% off flights with SBI Card", code: "SBIFLY", issuer: "SBI Card", network: null, pct: 12, max: 2000, minSpend: 5000 },
  { id: "mmt-gen", merchant: "MakeMyTrip", title: "₹1,200 off domestic flights", code: "MMTFLY", issuer: null, network: null, flat: 1200, minSpend: 8000 },
  { id: "bms-gen", merchant: "BookMyShow", title: "Buy 1 get 1 on movie tickets", code: "BMS1", issuer: null, network: "visa", pct: 50, max: 250, minSpend: 300 },
  { id: "amex-dine", merchant: "District", title: "20% off dining with Amex", code: null, issuer: "American Express", network: null, pct: 20, max: 1000, minSpend: 2000 },
];

export const catalogById = Object.fromEntries(CATALOG.map((c) => [c.id, c]));
