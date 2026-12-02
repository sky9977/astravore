// Vercel Cron entry for the daily bill-reminder job (schedule in vercel.json).
// Vercel sends "Authorization: Bearer <CRON_SECRET>" when CRON_SECRET is set.
import job from "../../netlify/functions/push-reminders.mjs";

export const config = { maxDuration: 60 };

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Forbidden", { status: 403 });
  }
  await job();
  return Response.json({ ok: true });
}
