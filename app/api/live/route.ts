import { NextResponse } from 'next/server';
import { getLiveMatches } from '@/lib/football-api';
// GET /api/live — 前端每 12 秒輪詢此端點。金鑰只在伺服器使用。
// 備用方案：如 football-data.org 額度用完，可在此改為抓取公開即時比分來源
// （例如 ESPN 公開 API），並保持同一回傳格式 { matches: [...] }。
export async function GET() {
  try { const matches = await getLiveMatches(); return NextResponse.json({ matches }); }
  catch (e: any) { return NextResponse.json({ error: e.message, matches: [] }, { status: 502 }); }
}
