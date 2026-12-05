// Loads the card database from Supabase (table card_catalog, see
// supabase/migration_003_card_catalog.sql), falling back to the built-in
// records in cards.mjs when the table is missing, empty or unreachable.
// Every record is validated; invalid rows are skipped, never served.
import { CARDS as BUILT_IN, CARD_DATA_STATUS, SIM_CATEGORIES, validateCard } from "./cards.mjs";

let cache = { at: 0, cards: null, source: null };
const TTL = 5 * 60_000;

export async function loadCards(db) {
  if (cache.cards && Date.now() - cache.at < TTL) return cache;
  if (db) {
    try {
      const { data, error } = await db.from("card_catalog").select("id, data, active").eq("active", true);
      if (!error && Array.isArray(data) && data.length) {
        const cards = data.map((r) => ({ ...r.data, id: r.id })).filter((c) => validateCard(c).length === 0);
        if (cards.length) {
          cache = { at: Date.now(), cards, source: "database" };
          return cache;
        }
      }
    } catch {}
  }
  cache = { at: Date.now(), cards: BUILT_IN, source: "built-in" };
  return cache;
}

const norm = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]+/g, " ").trim();

// q matches bank, card name, network and tags; the other filters must match exactly.
export function searchCards(cards, { q = "", issuer = "", network = "", tag = "" } = {}) {
  const words = norm(q).split(/\s+/).filter(Boolean).slice(0, 6);
  return cards.filter((c) => {
    if (issuer && norm(c.issuer) !== norm(issuer)) return false;
    if (network && c.network !== network) return false;
    if (tag && !(c.tags || []).includes(tag)) return false;
    if (!words.length) return true;
    const hay = norm([c.issuer, c.name, c.network, NETWORK_NAMES[c.network], ...(c.tags || [])].join(" "));
    return words.every((w) => hay.includes(w));
  });
}

export const NETWORK_NAMES = { visa: "Visa", mc: "Mastercard", amex: "American Express", rupay: "RuPay", diners: "Diners Club" };
export const cardMeta = (source) => ({ ...CARD_DATA_STATUS, source, categories: SIM_CATEGORIES, networks: NETWORK_NAMES });
