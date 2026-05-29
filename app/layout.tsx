import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "스킬갭 — AI 커리어 스킬 진단",
  description: "현재 직무에서 목표 직무로. AI가 부족한 스킬 3가지를 진단하고 학습 로드맵을 제시합니다.",
  openGraph: {
    title: "스킬갭 — AI 커리어 스킬 진단",
    description: "현재 직무에서 목표 직무로. AI가 부족한 스킬 3가지를 진단합니다.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${geist.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
