// Best-card engine: ranks a set of cards for one purchase by reward value plus
// the best merchant offer that card qualifies for.
import { CATEGORIES, OFFERS, catalogById } from "./catalog.mjs";

const round = (n) => Math.round(n * 100) / 100;

export function rateFor(card, category, merchant) {
  if (merchant && card.merchant && merchant in card.merchant) return card.merchant[merchant];
  if (category in card.rates) return card.rates[category];
  return card.rates.other ?? 0;
}

export function offerValue(offer, amount) {
  if (amount < (offer.minSpend || 0)) return 0;
  if (offer.flat) return Math.min(offer.flat, amount);
  return Math.min((amount * offer.pct) / 100, offer.max ?? Infinity);
}

export function bestOfferFor(card, merchant, amount, offers = OFFERS) {
  if (!merchant) return null;
  let best = null;
  for (const o of offers) {
    if (o.merchant.toLowerCase() !== merchant.toLowerCase()) continue;
    if (o.issuer && o.issuer !== card.issuer) continue;
    if (o.network && o.network !== card.network) continue;
    const value = offerValue(o, amount);
    if (value > 0 && (!best || value > best.value)) best = { ...o, value: round(value) };
  }
  return best;
}

// cards: array of { catalogId, userCardId?, nickname? }
export function rankCards(cards, { category, amount, merchant }, offers = OFFERS) {
  if (!CATEGORIES.includes(category)) throw new Error("Unknown category");
  if (!(amount > 0) || amount > 10_000_000) throw new Error("Amount must be between 1 and 1,00,00,000");
  const results = [];
  for (const entry of cards) {
    const card = catalogById[entry.catalogId];
    if (!card) continue;
    const rate = rateFor(card, category, merchant);
    const reward = round((amount * rate) / 100);
    const offer = bestOfferFor(card, merchant, amount, offers);
    const total = round(reward + (offer ? offer.value : 0));
    results.push({
      userCardId: entry.userCardId ?? null,
      catalogId: card.id,
      name: `${card.issuer} ${card.name}`,
      nickname: entry.nickname ?? null,
      rate,
      reward,
      offer,
      total,
      effectivePct: round((total / amount) * 100),
    });
  }
  results.sort((a, b) => b.total - a.total || b.rate - a.rate);
  return results;
}
