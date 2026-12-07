import Link from 'next/link';
import { LEAGUES } from '@/lib/leagues';
import { SAMPLE_NEWS } from '@/lib/sample-data';
// 首頁：新聞 + 聯賽捷徑。真實新聞應由 /api/news 或 CMS 提供；未接通前顯示已標示的示範資料。
export default function Home() {
  return (
    <div className="space-y-6">
      <section className="rounded bg-white p-4 shadow-sm"><h1 className="text-2xl font-bold">今日足球</h1><p className="text-sm text-gray-500">即時比分、積分榜、新聞 — 全部香港繁體</p></section>
      <section><h2 className="mb-2 font-bold">熱門聯賽</h2><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{LEAGUES.map(l => <Link key={l.code} href={`/leagues?code=${l.code}`} className="rounded bg-white p-3 text-center shadow-sm">{l.name}<div className="text-xs text-gray-500">{l.country}</div></Link>)}</div></section>
      <section><h2 className="mb-2 font-bold">頭條新聞 <span className="text-xs font-normal text-amber-700">（以下為示範資料，接通新聞來源後會替換）</span></h2><div className="space-y-2">{SAMPLE_NEWS.map(n => <article key={n.id} className="rounded bg-white p-3 shadow-sm"><span className="text-xs text-primary">{n.tag}</span><h3 className="font-medium">{n.title}</h3><p className="text-xs text-gray-500">{n.source} · {n.time}</p></article>)}</div></section>
    </div>
  );
}
