import { NextResponse } from 'next/server';
import { getStandings } from '@/lib/football-api';
import { HKPL_AS_OF, HKPL_SOURCE } from '@/lib/hkpl-standings';
// GET /api/standings?code=PL 或 ?league=PL — 每次都重新向 API 取榜，賽果一變即反映。
// 港超聯（HKPL）不在 football-data.org 免費版覆蓋範圍，getStandings 會回傳
// 精選真實榜，絕對唔會退回英超榜。舊版只認 ?code=，?league=HKPL 會靜靜
// 變成預設 PL——呢個就係港超榜顯示阿仙奴嗰個 bug，已修。
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const code = params.get('code') ?? params.get('league') ?? 'PL';
  try {
    const table = await getStandings(code);
    if (code === 'HKPL') {
      return NextResponse.json({ table, meta: { curated: true, source: HKPL_SOURCE, asOf: HKPL_AS_OF } });
    }
    return NextResponse.json({ table });
  } catch (e: any) {
    return NextResponse.json({ error: e.message, table: [] }, { status: 502 });
  }
}
