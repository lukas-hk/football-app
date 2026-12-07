import Link from 'next/link';
import { LEAGUES } from '@/lib/leagues';
import { SAMPLE_NEWS } from '@/lib/sample-data';
import { getMatchesByDate } from '@/lib/football-api';
import MatchCard from '@/components/MatchCard';

// 首頁（懂球帝式）：新聞頻道（頭條 / 轉會 / 深度）+ 今日重要賽事 + 熱門聯賽。
// 新聞現階段為已標示的示範資料，接通新聞來源後替換；
// 今日賽事來自 football-data.org 即時數據。
const CHANNELS = ['頭條', '轉會', '深度'] as const;

function hkToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

export default async function Home({ searchParams }: { searchParams: { channel?: string } }) {
  const channel = CHANNELS.includes(searchParams.channel as any) ? searchParams.channel! : '頭條';
  const news = SAMPLE_NEWS.filter((n) => n.channel === channel);
  let matches: any[] = [];
  try { matches = await getMatchesByDate(hkToday()); } catch { matches = []; }
  return (
    <div className="space-y-6">
      <section className="rounded bg-white p-4 shadow-sm"><h1 className="text-2xl font-bold">球神</h1><p className="text-sm text-gray-500">即時比分、積分榜、新聞 — 全部香港繁體</p></section>

      <section>
        <div className="mb-2 flex gap-1 rounded bg-white p-1 shadow-sm">
          {CHANNELS.map((c) => (
            <Link key={c} href={`/?channel=${c}`} className={`flex-1 rounded px-2 py-2 text-center text-sm font-bold ${c === channel ? 'bg-primary text-white' : 'text-gray-600'}`}>{c}</Link>
          ))}
        </div>
        <p className="mb-2 text-xs text-amber-700">以下為示範資料，接通新聞來源後會替換。</p>
        <div className="space-y-2">{news.map((n) => <article key={n.id} className="rounded bg-white p-3 shadow-sm"><span className="text-xs text-primary">{n.tag}</span><h3 className="font-medium">{n.title}</h3><p className="text-xs text-gray-500">{n.source} · {n.time}</p></article>)}</div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">今日重要賽事</h2><Link href="/matches" className="text-sm text-primary">比賽中心 →</Link></div>
        {matches.length === 0 && <p className="rounded bg-white p-4 text-sm text-gray-500">今日暫無進行中 / 已排賽事（或未設定 API 金鑰）。</p>}
        <div className="space-y-2">{matches.slice(0, 5).map((m: any) => <MatchCard key={m.id} m={m} />)}</div>
      </section>

      <section><h2 className="mb-2 font-bold">熱門聯賽</h2><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{LEAGUES.map((l) => <Link key={l.code} href={`/leagues?code=${l.code}`} className="rounded bg-white p-3 text-center shadow-sm">{l.name}<div className="text-xs text-gray-500">{l.country}</div></Link>)}</div></section>
    </div>
  );
}
