import './globals.css';
import Nav from '@/components/Nav';
import BottomNav from '@/components/BottomNav';
import type { Metadata } from 'next';
const SITE_URL = 'https://football-app-phi-five.vercel.app';
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: '球神 | 香港繁體足球資訊',
  description: '球神：香港繁體足球資訊 — 即時比分、積分榜、聯賽、球隊、球員、新聞，全部香港繁體中文，球員名跟香港馬會譯音。無博彩內容。',
  keywords: ['球神', '香港足球', '英超', '西甲', '即時比分', '積分榜', '港超聯', '足球新聞', '香港繁體', '射手榜'],
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'zh_HK',
    url: SITE_URL,
    siteName: '球神',
    title: '球神 | 香港繁體足球資訊',
    description: '香港繁體足球資訊 — 即時比分、積分榜、聯賽、球隊、球員、新聞，全部香港繁體中文。',
  },
  twitter: {
    card: 'summary',
    title: '球神 | 香港繁體足球資訊',
    description: '香港繁體足球資訊 — 即時比分、積分榜、聯賽、球隊、球員、新聞。',
  },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="zh-Hant-HK"><body><Nav /><main className="mx-auto max-w-3xl px-3 pb-24 pt-4">{children}</main><footer className="p-4 pb-20 text-center text-xs text-muted">球神 · 資料來源 football-data.org · 本 App 不提供任何賠率或博彩內容</footer><BottomNav /></body></html>);
}
