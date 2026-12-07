import { SAMPLE_NEWS } from '@/lib/sample-data';
// 新聞頁：現階段顯示已標示的示範新聞。
// 正式上線建議接：球會 / 聯賽官方 RSS、或 The Guardian / BBC Sport RSS（經伺服器抓取並翻譯/摘要），切勿直接盜用付費內容。
export default function NewsPage() {
  return (<div className="space-y-2"><h1 className="text-xl font-bold">足球新聞</h1><p className="text-xs text-amber-700">以下為示範資料，接通新聞來源後替換。</p>{SAMPLE_NEWS.map(n => <article key={n.id} className="rounded bg-white p-3 shadow-sm"><span className="text-xs text-primary">{n.tag}</span><h3 className="font-medium">{n.title}</h3><p className="text-xs text-gray-500">{n.source} · {n.time}</p></article>)}</div>);
}
