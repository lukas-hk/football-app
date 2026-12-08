import Link from 'next/link';
import { LEAGUES } from '@/lib/leagues';
import { fetchNews, type NewsItem } from '@/lib/news';
import { getMatchesByDate } from '@/lib/football-api';
import { hkToday, hkDateTime } from '@/lib/time';
import MatchCard from '@/components/MatchCard';
import SectionTitle from '@/components/SectionTitle';
import ArticleImage from '@/components/ArticleImage';

// 首頁（懂球帝式）：真新聞頻道（頭條 / 轉會 / 深度）+ 今日重要賽事 + 熱門聯賽。
// 新聞來自體路 / BBC / ESPN 真實 RSS（英文翻譯成香港繁體）；
// 頻道按標題關鍵詞分類：轉會（轉會 / 簽約 / 加盟 / transfer / sign）、
// 深度（分析 / 專訪 / 點解 / 拆解 / analysis / interview），其餘歸頭條。
// 全部來源失敗時顯示「暫時未能取得即時新聞」，絕不以示範資料充當真新聞。
const CHANNELS = ['頭條', '轉會', '深度'] as const;

function isTransfer(t: string): boolean {
  return /轉會|簽約|加盟|續約|外借|收購|transfer|sign|signing|joins|deal|bid/i.test(t);
}
function isDepth(t: string): boolean {
  return /分析|專訪|點解|拆解|評論|背後|專欄|analysis|interview|opinion|explained|tactics/i.test(t);
}
function filterByChannel(items: NewsItem[], channel: string): NewsItem[] {
  if (channel === '轉會') return items.filter((n) => isTransfer(n.title) || isTransfer(n.originalTitle ?? ''));
  if (channel === '深度') return items.filter((n) => isDepth(n.title) || isDepth(n.originalTitle ?? ''));
  return items.filter((n) => !isTransfer(n.title) && !isDepth(n.title));
}

export default async function Home({ searchParams }: { searchParams: { channel?: string; count?: string } }) {
  const channel = CHANNELS.includes(searchParams.channel as any) ? searchParams.channel! : '頭條';
  const count = Math.min(Math.max(Number(searchParams.count ?? 6) || 6, 6), 50);
  let news: NewsItem[] = [];
  let newsError = false;
  try {
    news = await fetchNews();
  } catch {
    newsError = true;
  }
  const shown = filterByChannel(news, channel);
  let matches: any[] = [];
  try {
    matches = await getMatchesByDate(hkToday());
  } catch {
    matches = [];
  }
  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h1 className="text-2xl font-extrabold text-ink">球神</h1>
        <p className="text-sm text-muted">即時比分、積分榜、新聞 — 全部香港繁體 · 所有時間均為香港時間</p>
      </section>

      <section>
        <div className="grid grid-cols-2 gap-2">
          <Link href="/teams" className="flex min-h-[64px] items-center gap-3 rounded-xl bg-white p-3 shadow-sm active:bg-green-50">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg text-white" aria-hidden>🛡️</span>
            <span className="min-w-0 flex-1">
              <span className="block font-extrabold text-ink">球隊</span>
              <span className="block text-xs text-muted">撳入去揀球隊睇陣容 ›</span>
            </span>
            <span className="shrink-0 text-xl font-bold text-primary" aria-hidden>›</span>
          </Link>
          <Link href="/players" className="flex min-h-[64px] items-center gap-3 rounded-xl bg-white p-3 shadow-sm active:bg-green-50">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg text-white" aria-hidden>👤</span>
            <span className="min-w-0 flex-1">
              <span className="block font-extrabold text-ink">球員</span>
              <span className="block text-xs text-muted">撳入去揀球員睇詳情 ›</span>
            </span>
            <span className="shrink-0 text-xl font-bold text-primary" aria-hidden>›</span>
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-2 flex gap-1 rounded-xl bg-white p-1 shadow-sm">
          {CHANNELS.map((c) => (
            <Link key={c} href={`/?channel=${c}`} className={`flex-1 rounded-lg px-2 py-2 text-center text-sm font-bold ${c === channel ? 'bg-primary text-white' : 'text-gray-600'}`}>{c}</Link>
          ))}
        </div>
        {newsError || news.length === 0 ? (
          <p className="rounded-xl bg-white p-4 text-sm text-gray-500 shadow-sm">暫時未能取得即時新聞（各新聞來源暫時未能連接），請稍後再試。</p>
        ) : shown.length === 0 ? (
          <p className="rounded-xl bg-white p-4 text-sm text-gray-500 shadow-sm">呢個頻道暫時未有相關新聞，試下其他頻道。</p>
        ) : (
          <div className="space-y-2">
            {shown.slice(0, count).map((n, i) => (
              <article key={n.link} className={`rounded-xl bg-white p-3 shadow-sm ${i === 0 ? 'border-l-4 border-primary' : ''}`}>
                <Link href={`/news/${n.id}`} className="block">
                  {i === 0 && n.image && (
                    <ArticleImage src={n.image} alt={n.title} className="mb-2 aspect-[16/8] w-full rounded-lg object-cover" />
                  )}
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-bold text-primary">{n.source}</span>
                      <h3 className={`mt-0.5 font-extrabold text-ink ${i === 0 ? 'text-lg leading-snug' : 'leading-snug'}`}>{n.title}</h3>
                      {n.translated && n.originalTitle && <p className="mt-0.5 text-xs text-muted">原文：{n.originalTitle}</p>}
                      <p className="mt-1 text-xs text-muted">香港時間 {hkDateTime(n.pubDate)} · 撳入內文 →</p>
                    </div>
                    {i !== 0 && n.image && (
                      <ArticleImage src={n.image} alt={n.title} className="h-[68px] w-[104px] shrink-0 rounded-lg object-cover" />
                    )}
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
        <div className="mt-2 flex items-center justify-between">
          <p className="text-xs text-muted">共 {shown.length} 則 · 已顯示 {Math.min(count, shown.length)} 則</p>
          <div className="flex gap-2">
            {shown.length > count && (
              <Link href={`/?channel=${channel}&count=${count + 6}`} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white shadow-sm">載入更多 ↓</Link>
            )}
            <Link href="/news" className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-primary shadow-sm">全部新聞 →</Link>
          </div>
        </div>
      </section>

      <section>
        <SectionTitle right={<Link href="/matches" className="text-sm font-bold text-primary">比賽中心 →</Link>}>今日重要賽事</SectionTitle>
        {matches.length === 0 && <p className="rounded-xl bg-white p-4 text-sm text-muted shadow-sm">今日暫無進行中 / 已排賽事（或未設定 API 金鑰）。</p>}
        <div className="space-y-2">{matches.slice(0, 5).map((m: any) => <MatchCard key={m.id} m={m} />)}</div>
      </section>

      <section>
        <SectionTitle>熱門聯賽</SectionTitle>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {LEAGUES.map((l) => (
            <Link key={l.code} href={`/leagues?code=${l.code}`} className="rounded-xl bg-white p-3 text-center shadow-sm">
              <span className="font-bold text-ink">{l.name}</span>
              <div className="text-xs text-muted">{l.country}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
