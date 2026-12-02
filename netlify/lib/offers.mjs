// Loads merchant offers from the database (editable on the admin page),
// falling back to the built-in sample list if the table is empty or unreachable.
import { OFFERS as FALLBACK } from "./catalog.mjs";

let cache = { at: 0, offers: null };

export const fromRow = (r) => ({
  id: r.id, merchant: r.merchant, title: r.title, code: r.code || null,
  issuer: r.issuer || null, network: r.network || null,
  pct: r.pct == null ? undefined : Number(r.pct), flat: r.flat == null ? undefined : Number(r.flat),
  max: r.max_discount == null ? undefined : Number(r.max_discount), minSpend: Number(r.min_spend || 0),
  validUntil: r.valid_until || null, active: r.active !== false,
});

export async function loadOffers(db) {
  if (cache.offers && Date.now() - cache.at < 60_000) return cache.offers;
  try {
    const { data, error } = await db.from("offers").select("*").order("merchant");
    if (!error && Array.isArray(data) && data.length) {
      cache = { at: Date.now(), offers: data.map(fromRow) };
      return cache.offers;
    }
  } catch {}
  return FALLBACK;
}

export const clearOffersCache = () => { cache = { at: 0, offers: null }; };
