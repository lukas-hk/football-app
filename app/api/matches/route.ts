import { NextResponse } from 'next/server';
import { getMatchesByDate, getMatch } from '@/lib/football-api';
import { hkToday } from '@/lib/time';

// GET /api/matches?date=YYYY-MM-DD  或  /api/matches?id=123
// 預設日期為香港今日（Asia/Hong_Kong）。
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (id) return NextResponse.json({ match: await getMatch(Number(id)) });
    const date = searchParams.get('date') ?? hkToday();
    return NextResponse.json({ matches: await getMatchesByDate(date) });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
