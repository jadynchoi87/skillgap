"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const POPULAR_JOBS = [
  "마케터", "개발자", "디자이너", "기획자", "데이터 분석가",
  "PM/PO", "영업", "CS/운영", "콘텐츠 크리에이터", "HR",
];

const YEARS_OPTIONS = [
  "1년 미만", "1~3년", "3~5년", "5~7년", "7년 이상",
];

export default function Home() {
  const router = useRouter();
  const [currentJob, setCurrentJob] = useState("");
  const [years, setYears] = useState("");
  const [targetJob, setTargetJob] = useState("");
  const [concern, setConcern] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!currentJob || !targetJob) {
      alert("현재 직무와 목표 직무를 입력해주세요.");
      return;
    }
    try {
      setLoading(true);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentJob, years, targetJob, concern }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "분석 중 오류가 발생했습니다.");
        return;
      }
      const params = new URLSearchParams({
        d: btoa(encodeURIComponent(JSON.stringify({ currentJob, years, targetJob, concern }))),
      });
      router.push(`/result?${params.toString()}`);
    } catch {
      alert("분석 요청 중 문제가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="mx-auto max-w-lg bg-white min-h-screen shadow-sm">

        <header className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <span className="text-xl font-extrabold text-blue-600">스킬갭</span>
          <span className="text-xs font-semibold text-gray-400 tracking-wider">AI CAREER DIAGNOSIS</span>
        </header>

        <div className="px-6 pt-8">
          <div className="inline-block bg-blue-50 text-blue-600 text-xs font-bold tracking-wider px-3 py-1.5 rounded-full mb-5">
            AI 직무 전환 스킬 진단
          </div>
          <h1 className="text-3xl font-extrabold leading-tight text-gray-900 mb-4">
            목표 직무까지,<br />
            <span className="text-blue-600">부족한 스킬 3가지</span>를<br />
            30초면 알 수 있습니다.
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed mb-6">
            현재 직무와 목표 직무를 입력하면<br />
            AI가 스킬 갭을 진단하고 학습 로드맵을 제시합니다.
          </p>
        </div>

        <div className="mx-6 mb-6 bg-gray-900 rounded-2xl p-5">
          <p className="text-lg font-extrabold text-white leading-relaxed mb-3">
            이직하고 싶은데<br />
            <span className="text-blue-400">뭘 준비해야 할지 모르겠다면?</span>
          </p>
          <div className="flex flex-col gap-2.5">
            {[
              '"PM 되고 싶은데 뭐부터 해야 하지?"',
              '"개발자인데 기획으로 가려면 뭐가 필요하지?"',
              '"경력 3년인데 이직하면 경쟁력 있을까?"',
            ].map((text, i) => (
              <div key={i} className="flex gap-2.5 items-start">
                <span className="text-blue-400 font-bold text-sm mt-0.5 shrink-0">&rarr;</span>
                <span className="text-sm text-gray-300 leading-relaxed">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-6 mb-6 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">&#128202;</span>
            <div>
              <p className="text-xs text-gray-400">누적 진단</p>
              <p className="text-sm font-bold text-gray-700">- 건</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">&#128274;</span>
            <div>
              <p className="text-xs text-gray-400">데이터 보안</p>
              <p className="text-sm font-bold text-gray-700">분석 후 미저장</p>
            </div>
          </div>
        </div>

        <div className="mx-4 mb-8 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-gray-900 text-center mb-1">정보를 입력해주세요</h2>
          <p className="text-xs text-gray-400 text-center mb-6">입력 정보는 분석 후 저장되지 않습니다</p>

          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">현재 직무</label>
              <input
                type="text"
                list="currentJobs"
                placeholder="예: 마케터"
                value={currentJob}
                onChange={(e) => setCurrentJob(e.target.value)}
                className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition"
              />
              <datalist id="currentJobs">
                {POPULAR_JOBS.map((job) => <option key={job} value={job} />)}
              </datalist>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">경력</label>
              <select
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition bg-white"
              >
                <option value="">선택해주세요</option>
                {YEARS_OPTIONS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">목표 직무</label>
              <input
                type="text"
                list="targetJobs"
                placeholder="예: PM/PO"
                value={targetJob}
                onChange={(e) => setTargetJob(e.target.value)}
                className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition"
              />
              <datalist id="targetJobs">
                {POPULAR_JOBS.map((job) => <option key={job} value={job} />)}
              </datalist>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                현재 고민 <span className="text-gray-400 font-normal">(선택)</span>
              </label>
              <textarea
                placeholder="예: PM으로 전환하고 싶은데 어디서부터 시작해야 할지 모르겠어요"
                value={concern}
                onChange={(e) => setConcern(e.target.value)}
                rows={2}
                className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 outline-none focus:border-blue-500 transition resize-none"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="mt-2 py-4 text-base font-extrabold rounded-2xl border-none text-white cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: loading ? "#d1d5db" : "linear-gradient(135deg, #2563eb, #1d4ed8)",
                boxShadow: loading ? "none" : "0 8px 24px rgba(37,99,235,0.3)",
              }}
            >
              {loading ? "AI가 분석 중..." : "내 스킬 갭 무료 진단하기 →"}
            </button>
            <p className="text-center text-xs text-gray-400 -mt-2">무료 · 회원가입 없음 · 30초 소요</p>
          </div>
        </div>

      </div>
    </div>
  );
}
