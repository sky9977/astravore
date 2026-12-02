// Daily job: sends a push notification to users whose card bill is due in 3 days.
// Runs at 03:30 UTC (09:00 IST). Needs SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY. Does nothing if any of them is missing.
import { createClient } from "@supabase/supabase-js";
import * as webpushNs from "web-push";
const webpush = webpushNs.default ?? webpushNs;
import { catalogById } from "../lib/catalog.mjs";

const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]) || "";

export default async () => {
  const need = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY"];
  if (need.some((k) => !env(k))) {
    console.log("push-reminders: not configured, skipping");
    return;
  }
  webpush.setVapidDetails(env("VAPID_SUBJECT") || "https://swipit.in", env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });

  // Day of month 3 days from now, in India time.
  const ist = new Date(Date.now() + 5.5 * 3600e3 + 3 * 86400e3);
  const dueDay = ist.getUTCDate();

  const { data: cards, error } = await db.from("user_cards").select("user_id, catalog_id, nickname").eq("due_day", dueDay);
  if (error) return console.error("push-reminders cards", error.message);
  if (!cards.length) return console.log("push-reminders: no bills due on day", dueDay);

  const byUser = new Map();
  for (const c of cards) byUser.set(c.user_id, [...(byUser.get(c.user_id) || []), c]);
  const { data: subs, error: se } = await db.from("push_subscriptions").select("id, user_id, endpoint, p256dh, auth").in("user_id", [...byUser.keys()]);
  if (se) return console.error("push-reminders subs", se.message);

  let sent = 0;
  for (const s of subs) {
    const list = byUser.get(s.user_id) || [];
    const names = list.map((c) => c.nickname || (catalogById[c.catalog_id] ? `${catalogById[c.catalog_id].issuer} ${catalogById[c.catalog_id].name}` : "Your card"));
    const payload = JSON.stringify({
      title: names.length === 1 ? `${names[0]} bill due in 3 days` : `${names.length} card bills due in 3 days`,
      body: "Pay on time to avoid interest and late fees.",
      url: "/#wallet",
    });
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400 });
      sent++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await db.from("push_subscriptions").delete().eq("id", s.id);
      else console.error("push-reminders send", e.statusCode, e.body);
    }
  }
  console.log(`push-reminders: sent ${sent} of ${subs.length}`);
};

export const config = { schedule: "30 3 * * *" };
