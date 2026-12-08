import { NextResponse } from 'next/server';
import { fetchNews } from '@/lib/news';
// GET /api/news — 真新聞（體路 RSS 原文 + BBC / ESPN 翻譯成香港繁體）。
// 路由每次執行，但底層 RSS 抓取經 Next 資料快取（480 秒 = 8 分鐘），翻譯經記憶體快取（24 小時），
// 所以唔會每次重抓重譯；全部來源失敗時回傳空陣列，唔用示範資料充數。
// 支援 ?page=N&perPage=M 分頁（預設回傳全部最多 50 則）。
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const perPage = Math.min(Math.max(Number(searchParams.get('perPage') ?? 50) || 50, 1), 50);
    const page = Math.max(Number(searchParams.get('page') ?? 1) || 1, 1);
    const all = await fetchNews();
    const total = all.length;
    const items = all.slice((page - 1) * perPage, page * perPage);
    return NextResponse.json({ items, total, page, perPage, updatedAt: new Date().toISOString() });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, items: [], total: 0 }, { status: 502 });
  }
}
