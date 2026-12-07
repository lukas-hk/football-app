import { NextResponse } from 'next/server';
import { getMatchesByDate, getMatch } from '@/lib/football-api';

// GET /api/matches?date=YYYY-MM-DD  或  /api/matches?id=123
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (id) return NextResponse.json({ match: await getMatch(Number(id)) });
    const date = searchParams.get('date') ?? new Date().toISOString().slice(0, 10);
    return NextResponse.json({ matches: await getMatchesByDate(date) });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
