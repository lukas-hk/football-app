import { NextResponse } from 'next/server';
import { getStandings } from '@/lib/football-api';
// GET /api/standings?code=PL — 每次都重新向 API 取榜，賽果一變即反映。
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get('code') ?? 'PL';
  try { const table = await getStandings(code); return NextResponse.json({ table }); }
  catch (e: any) { return NextResponse.json({ error: e.message, table: [] }, { status: 502 }); }
}
