"use client";

import { useEffect, useState } from "react";

type Stats = {
  total: Record<string, number>;
  daily: Record<string, Record<string, number>>;
};

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats").then((r) => r.json()).then(setStats);
  }, []);

  if (!stats) return <div className="p-8 text-center text-gray-400">불러오는 중...</div>;

  const totalClicks = Object.values(stats.total).reduce((a, b) => a + Number(b), 0);
  const sortedCourses = Object.entries(stats.total).sort((a, b) => Number(b[1]) - Number(a[1]));
  const sortedDays = Object.entries(stats.daily).sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div className="min-h-screen bg-[#f8fafc] p-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-6">클릭 대시보드</h1>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <p className="text-sm text-gray-500">총 어필리에이트 클릭</p>
          <p className="text-4xl font-extrabold text-blue-600">{totalClicks}</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">강의별 클릭 순위</h2>
          {sortedCourses.length === 0 ? (
            <p className="text-sm text-gray-400">아직 클릭 데이터가 없습니다</p>
          ) : (
            <div className="flex flex-col gap-2">
              {sortedCourses.map(([id, count], i) => (
                <div key={id} className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-sm text-gray-700">{i + 1}. {id}</span>
                  <span className="text-sm font-bold text-blue-600">{String(count)}회</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">일별 클릭 추이</h2>
          {sortedDays.length === 0 ? (
            <p className="text-sm text-gray-400">아직 일별 데이터가 없습니다</p>
          ) : (
            <div className="flex flex-col gap-1">
              {sortedDays.map(([date, data]) => {
                const dayTotal = Object.values(data).reduce((a, b) => a + Number(b), 0);
                return (
                  <div key={date} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 w-24 shrink-0">{date}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
                      <div
                        className="bg-blue-500 h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, dayTotal * 5)}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-gray-600 w-8 text-right">{dayTotal}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
