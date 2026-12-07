import Link from 'next/link';
import { getMatchesByDate, getMatch } from '@/lib/football-api';
import MatchCard from '@/components/MatchCard';
import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';

// 比賽中心（懂球帝式）：按日期睇賽程 / 賽果，撳入單場詳情。
// ?date=YYYY-MM-DD（預設今日，香港時間）；?id=賽事編號 → 單場詳情。
function hkDate(offsetDays: number): string {
  const now = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export default async function MatchesPage({ searchParams }: { searchParams: { date?: string; id?: string } }) {
  // 單場詳情
  if (searchParams.id) {
    try {
      const m: any = await getMatch(Number(searchParams.id));
      const live = ['LIVE', 'IN_PLAY', 'PAUSED'].includes(m.status);
      return (
        <div className="space-y-4">
          <Link href="/matches" className="text-sm text-primary">← 返回比賽中心</Link>
          <div className="rounded bg-white p-4 text-center shadow-sm">
            <p className="text-xs text-gray-500">{m.competition?.name} · {new Date(m.utcDate).toLocaleString('zh-HK')}</p>
            <div className="mt-3 flex items-center justify-center gap-4">
              <span className="flex flex-col items-center gap-1"><TeamCrest src={m.homeTeam?.crest} name={m.homeTeam?.name ?? ''} size={48} /><TeamName id={m.homeTeam?.id} name={m.homeTeam?.name} shortName={m.homeTeam?.shortName} /></span>
              <b className="text-3xl">{m.score?.fullTime?.home ?? '-'} : {m.score?.fullTime?.away ?? '-'}</b>
              <span className="flex flex-col items-center gap-1"><TeamCrest src={m.awayTeam?.crest} name={m.awayTeam?.name ?? ''} size={48} /><TeamName id={m.awayTeam?.id} name={m.awayTeam?.name} shortName={m.awayTeam?.shortName} /></span>
            </div>
            <p className="mt-3 text-sm font-bold text-live">{live ? `● 直播 ${m.minute ?? ''}` : m.status === 'FINISHED' ? '完場' : m.status}</p>
            {m.venue && <p className="mt-1 text-sm text-gray-500">球場：{m.venue}</p>}
          </div>
          <div className="rounded bg-white p-4 text-sm text-gray-500 shadow-sm">
            賽況數據（入球者、換人、統計等）未由免費數據源提供；現階段只顯示比分與球隊資料，詳細事件數據待接通更完整的數據源（見路線圖）。
          </div>
        </div>
      );
    } catch (e: any) {
      return <div className="space-y-4"><Link href="/matches" className="text-sm text-primary">← 返回比賽中心</Link><p className="rounded bg-amber-100 p-4 text-sm">未能載入賽事：{e.message}</p></div>;
    }
  }

  const date = searchParams.date ?? hkDate(0);
  const yesterday = hkDate(-1);
  const today = hkDate(0);
  const tomorrow = hkDate(1);
  let matches: any[] = [];
  let error = '';
  try { matches = await getMatchesByDate(date); } catch (e: any) { error = e.message; }
  const groups = new Map<string, any[]>();
  for (const m of matches) {
    const key = m.competition?.name ?? '其他';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(m);
  }
  const label = new Date(`${date}T00:00:00+08:00`).toLocaleDateString('zh-HK', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">比賽中心</h1>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/matches?date=${yesterday}`} className="rounded bg-white px-3 py-1 text-sm shadow-sm">昨日</Link>
        <Link href={`/matches?date=${today}`} className={`rounded px-3 py-1 text-sm shadow-sm ${date === today ? 'bg-primary text-white' : 'bg-white'}`}>今日</Link>
        <Link href={`/matches?date=${tomorrow}`} className="rounded bg-white px-3 py-1 text-sm shadow-sm">明日</Link>
        <form action="/matches" method="get" className="flex items-center gap-2">
          <input type="date" name="date" defaultValue={date} className="rounded border px-2 py-1 text-sm" />
          <button className="rounded bg-primary px-3 py-1 text-sm text-white">跳轉</button>
        </form>
      </div>
      <p className="text-sm text-gray-500">{label} · {matches.length} 場</p>
      {error && <p className="rounded bg-amber-100 p-4 text-sm">未能載入賽程：{error}（請檢查 API 金鑰或稍後再試）</p>}
      {!error && matches.length === 0 && <p className="rounded bg-white p-4">呢日暫無賽事（免費版只覆蓋主要聯賽）。</p>}
      {Array.from(groups.entries()).map(([league, list]) => (
        <section key={league} className="space-y-2">
          <h2 className="font-bold">{league}</h2>
          {list.map((m: any) => <MatchCard key={m.id} m={m} />)}
        </section>
      ))}
    </div>
  );
}
