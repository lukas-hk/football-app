import './globals.css';
import Nav from '@/components/Nav';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: '足球資訊', description: '香港繁體足球資訊：即時比分、積分榜、聯賽、球隊、球員、新聞。無博彩內容。' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="zh-Hant-HK"><body className="bg-gray-100"><Nav /><main className="mx-auto max-w-5xl px-4 py-4">{children}</main><footer className="p-4 text-center text-xs text-gray-500">足球資訊 · 資料來源 football-data.org · 本 App 不提供任何賠率或博彩內容</footer></body></html>);
}
