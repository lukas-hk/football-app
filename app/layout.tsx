import './globals.css';
import Nav from '@/components/Nav';
import BottomNav from '@/components/BottomNav';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: '球神 | 香港繁體足球資訊', description: '球神：香港繁體足球資訊 — 即時比分、積分榜、聯賽、球隊、球員、新聞。無博彩內容。' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="zh-Hant-HK"><body className="bg-gray-100"><Nav /><main className="mx-auto max-w-5xl px-4 pb-24 pt-4">{children}</main><footer className="p-4 pb-20 text-center text-xs text-gray-500">球神 · 資料來源 football-data.org · 本 App 不提供任何賠率或博彩內容</footer><BottomNav /></body></html>);
}
