import { getRedis } from "@/lib/redis";

export async function GET() {
  try {
    const redis = getRedis();

    const totalRaw = await redis.hgetall("skillgap:clicks");
    const total = totalRaw || {};

    const daily: Record<string, Record<string, number>> = {};
    const now = new Date();
    const dayKeys = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      return d.toISOString().slice(0, 10);
    });
    const dayResults = await Promise.all(
      dayKeys.map((key) => redis.hgetall(`skillgap:daily:${key}`))
    );
    dayKeys.forEach((key, i) => {
      const dayData = dayResults[i];
      if (dayData && Object.keys(dayData).length > 0) {
        daily[key] = dayData as Record<string, number>;
      }
    });

    return Response.json({ total, daily });
  } catch (e) {
    console.error("stats error:", e);
    return Response.json({ total: {}, daily: {} });
  }
}
