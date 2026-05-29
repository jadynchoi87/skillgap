import { getRedis } from "@/lib/redis";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const url = searchParams.get("url");

  if (!url) {
    return Response.json({ error: "url parameter required" }, { status: 400 });
  }

  try {
    const redis = getRedis();
    const today = new Date().toISOString().slice(0, 10);

    await Promise.all([
      redis.hincrby("skillgap:clicks", id || "unknown", 1),
      redis.hincrby(`skillgap:daily:${today}`, id || "unknown", 1),
    ]);
  } catch (e) {
    console.error("Redis tracking error:", e);
  }

  return Response.redirect(decodeURIComponent(url), 302);
}
