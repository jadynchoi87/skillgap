"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import coursesData from "@/data/courses.json";

const LEVEL_CONFIG = {
  critical: { label: "필수", color: "bg-red-100 text-red-700", dot: "bg-red-500" },
  important: { label: "중요", color: "bg-amber-100 text-amber-700", dot: "bg-amber-500" },
  "nice-to-have": { label: "권장", color: "bg-green-100 text-green-700", dot: "bg-green-500" },
} as const;

type SkillGap = {
  skill: string;
  level: "critical" | "important" | "nice-to-have";
  reason: string;
  roadmap: string;
  keywords: string[];
};

type AnalysisResult = {
  currentStrengths: string[];
  skillGaps: SkillGap[];
  transitionAdvice: string;
  timeEstimate: string;
};

function findCourses(currentJob: string, targetJob: string, keywords: string[]) {
  const patternKey = `${currentJob}→${targetJob}`;
  const patterns = coursesData.patterns as Record<string, { courses: { id: string; title: string; platform: string; url: string; matchKeywords: string[] }[] }>;
  const pattern = patterns[patternKey];

  if (pattern) {
    const matched = pattern.courses.filter((c) =>
      c.matchKeywords.some((mk) => keywords.some((k) => mk.includes(k) || k.includes(mk)))
    );
    if (matched.length > 0) return matched.slice(0, 2);
    return pattern.courses.slice(0, 2);
  }

  return keywords.slice(0, 2).map((kw, i) => ({
    id: `search-${i}`,
    title: `"${kw}" 관련 강의 검색`,
    platform: "inflearn",
    url: `${coursesData.fallbackSearchUrl}${encodeURIComponent(kw)}`,
    matchKeywords: [kw],
  }));
}

function ResultContent() {
  const searchParams = useSearchParams();
  const d = searchParams.get("d");

  const [unlockedGaps, setUnlockedGaps] = useState<Set<number>>(new Set());
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  let input: { currentJob: string; years: string; targetJob: string; concern: string } | null = null;
  try {
    if (d) input = JSON.parse(decodeURIComponent(atob(d)));
  } catch { /* 파싱 실패 */ }

  const inputStr = input ? JSON.stringify(input) : "";

  useEffect(() => {
    if (!input) { setLoading(false); return; }
    fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: inputStr,
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setError(true); }
        else { setResult(data); }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputStr]);

  if (!d || !input) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="text-center">
          <p className="text-gray-500">결과를 불러오지 못했습니다.</p>
          <a href="/" className="text-blue-600 font-bold mt-3 block">&larr; 다시 진단하기</a>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] gap-4">
        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">AI가 스킬 갭을 분석하고 있습니다...</p>
        <p className="text-gray-400 text-xs">약 10~20초 소요</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] gap-4">
        <p className="text-gray-500">분석에 실패했습니다.</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl"
        >
          다시 시도하기
        </button>
        <a href="/" className="text-blue-600 font-bold text-sm">&larr; 처음부터 다시</a>
      </div>
    );
  }

  const { currentJob, targetJob } = input;

  const handleCourseClick = (gapIndex: number, courseUrl: string, courseId: string) => {
    const trackUrl = `/api/go?id=${encodeURIComponent(courseId)}&url=${encodeURIComponent(courseUrl)}`;
    window.open(trackUrl, "_blank");
    setUnlockedGaps((prev) => new Set(prev).add(gapIndex));
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto max-w-lg bg-white min-h-screen shadow-sm">

        {/* 헤더 */}
        <header className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <a href="/" className="text-xl font-extrabold text-blue-600 no-underline">스킬갭</a>
          <span className="text-xs font-semibold text-gray-400 tracking-wider">진단 결과</span>
        </header>

        <div className="px-5 pt-6">
          <div className="inline-block bg-blue-50 text-blue-600 text-xs font-bold tracking-wider px-3 py-1.5 rounded-full mb-4">
            분석 완료
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 leading-tight mb-6">
            {currentJob} &rarr; {targetJob}<br />
            <span className="text-blue-600">스킬 갭 진단 결과</span>
          </h1>
        </div>

        {/* 현재 강점 */}
        <div className="mx-5 mb-4 bg-blue-50 rounded-2xl p-5">
          <p className="text-xs font-bold text-blue-600 tracking-wider mb-2">현재 강점</p>
          <div className="flex flex-wrap gap-2">
            {result.currentStrengths.map((s, i) => (
              <span key={i} className="bg-white text-blue-700 text-sm font-semibold px-3 py-1.5 rounded-full">
                &#10003; {s}
              </span>
            ))}
          </div>
        </div>

        {/* 전환 조언 */}
        <div className="mx-5 mb-6 bg-gray-900 rounded-2xl p-5">
          <p className="text-xs font-bold text-gray-400 tracking-wider mb-2">핵심 조언</p>
          <p className="text-base font-bold text-white leading-relaxed">{result.transitionAdvice}</p>
          <p className="text-xs text-gray-400 mt-3">예상 전환 기간: {result.timeEstimate}</p>
        </div>

        {/* 스킬 갭 카드 3개 */}
        <div className="px-5 mb-6">
          <h2 className="text-lg font-extrabold text-gray-900 mb-4">부족한 스킬 TOP 3</h2>

          <div className="flex flex-col gap-4">
            {result.skillGaps.map((gap, i) => {
              const config = LEVEL_CONFIG[gap.level] || LEVEL_CONFIG["nice-to-have"];
              const isUnlocked = unlockedGaps.has(i);
              const courses = findCourses(currentJob, targetJob, gap.keywords);

              return (
                <div key={i} className="border border-gray-200 rounded-2xl overflow-hidden">
                  {/* 공개 영역 */}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`w-2.5 h-2.5 rounded-full ${config.dot}`} />
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${config.color}`}>
                        {config.label}
                      </span>
                      <span className="text-base font-extrabold text-gray-900">{gap.skill}</span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{gap.reason}</p>
                  </div>

                  {/* 블러 영역 */}
                  <div className="border-t border-gray-100 p-5 bg-gray-50">
                    {isUnlocked ? (
                      <div>
                        <p className="text-xs font-bold text-blue-600 tracking-wider mb-2">학습 로드맵</p>
                        <p className="text-sm text-gray-700 leading-relaxed mb-4">{gap.roadmap}</p>
                        <p className="text-xs font-bold text-gray-500 tracking-wider mb-2">추천 강의</p>
                        <div className="flex flex-col gap-2">
                          {courses.map((c) => (
                            <a
                              key={c.id}
                              href={`/api/go?id=${c.id}&url=${encodeURIComponent(c.url)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-blue-600 font-semibold hover:underline"
                            >
                              &#128218; {c.title} <span className="text-xs text-gray-400">({c.platform})</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="select-none" style={{ filter: "blur(5px)" }}>
                          <p className="text-xs font-bold text-gray-400 mb-2">학습 로드맵</p>
                          <p className="text-sm text-gray-400 leading-relaxed">
                            1단계: 기초 개념 학습 &rarr; 2단계: 실습 프로젝트 &rarr; 3단계: 포트폴리오 구성
                          </p>
                        </div>
                        <button
                          onClick={() => handleCourseClick(i, courses[0]?.url || "#", courses[0]?.id || "unknown")}
                          className="mt-4 w-full py-3 text-sm font-bold rounded-xl text-white transition cursor-pointer"
                          style={{ background: "linear-gradient(135deg, #2563eb, #1d4ed8)" }}
                        >
                          &#128218; 추천 강의 보고 로드맵 열기 &rarr;
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 공유 + 하단 CTA */}
        <div className="px-5 pb-12 flex flex-col gap-3">
          <button
            onClick={() => {
              const url = window.location.href;
              navigator.clipboard.writeText(url).then(() => alert("링크가 복사되었습니다!"));
            }}
            className="w-full py-4 text-sm font-bold rounded-2xl bg-gray-900 text-white cursor-pointer"
          >
            &#128203; 이 진단 결과 공유하기
          </button>
          <a
            href="/"
            className="block w-full py-4 text-center text-sm font-bold rounded-2xl border-2 border-gray-200 text-gray-600 no-underline hover:border-blue-500 hover:text-blue-600 transition"
          >
            다른 직무도 진단해보기 &rarr;
          </a>
        </div>

      </div>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <p className="text-gray-400">분석 결과 불러오는 중...</p>
      </div>
    }>
      <ResultContent />
    </Suspense>
  );
}
