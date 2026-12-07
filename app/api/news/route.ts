import { NextResponse } from 'next/server';
import { fetchNews } from '@/lib/news';
// GET /api/news — 真新聞（體路 RSS 原文 + BBC / ESPN 翻譯成香港繁體）。
// 路由每次執行，但底層 RSS 抓取經 Next 資料快取（900 秒），翻譯經記憶體快取（24 小時），
// 所以唔會每次重抓重譯；全部來源失敗時回傳空陣列，唔用示範資料充數。
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const items = await fetchNews();
    return NextResponse.json({ items, updatedAt: new Date().toISOString() });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, items: [] }, { status: 502 });
  }
}
