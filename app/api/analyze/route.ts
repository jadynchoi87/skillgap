import OpenAI from "openai";
import { getRedis } from "@/lib/redis";

export async function POST(req: Request) {
  try {
    const { currentJob, years, targetJob, concern } = await req.json();

    if (!currentJob || !targetJob) {
      return Response.json(
        { error: "현재 직무와 목표 직무를 입력해주세요." },
        { status: 400 }
      );
    }

    // Redis 캐시 확인
    const redis = getRedis();
    const cacheKey = `skillgap:cache:${currentJob}:${years || "none"}:${targetJob}`;
    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return Response.json(typeof cached === "string" ? JSON.parse(cached) : cached);
      }
    } catch { /* 캐시 미스 — 계속 진행 */ }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const prompt = `
너는 커리어 전환 전문 컨설턴트다.
사용자의 현재 직무에서 목표 직무로 전환할 때 부족한 스킬을 진단한다.

사용자 정보:
- 현재 직무: ${currentJob}
- 경력: ${years || "미입력"}
- 목표 직무: ${targetJob}
- 고민: ${concern || "없음"}

문체 규칙:
- 한국어
- JSON만 반환
- 구체적이고 실무적으로. 뻔한 조언 금지
- 불편한 진실 최소 1개 포함
- 각 스킬 갭의 reason은 "현재 직무에서는 X하지만, 목표 직무에서는 Y해야 한다" 구조로

반드시 아래 JSON 형식으로만 답하라:

{
  "currentStrengths": ["현재 직무에서 갖고 있는 강점 2가지"],
  "skillGaps": [
    {
      "skill": "부족한 스킬 이름",
      "level": "critical | important | nice-to-have",
      "reason": "왜 이 스킬이 부족한지 2~3문장. 구체적으로.",
      "roadmap": "1단계: ... → 2단계: ... → 3단계: ...",
      "keywords": ["강의 검색용 키워드 2~3개"]
    }
  ],
  "transitionAdvice": "이 직무 전환에서 가장 중요한 조언 한 문장. 날카롭게.",
  "timeEstimate": "예상 전환 소요 기간 (예: 3~6개월)"
}

규칙:
- skillGaps는 반드시 3개
- level은 AI가 자율 판단. 단 최소 1개는 critical
- keywords는 한국어, 인프런에서 검색 가능한 실제 키워드로
- roadmap은 각 단계가 실행 가능한 구체적 행동이어야 함
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const text = response.choices[0]?.message?.content || "{}";
    const result = JSON.parse(text);

    // Redis 캐시 저장 (24시간) + 분석 카운터 증가
    try {
      await Promise.all([
        redis.set(cacheKey, JSON.stringify(result), { ex: 86400 }),
        redis.incr("skillgap:analyses"),
      ]);
    } catch { /* 캐시 저장 실패 무시 */ }

    return Response.json(result);
  } catch (error: unknown) {
    console.error("analyze error:", error);
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    return Response.json({ error: message }, { status: 500 });
  }
}
