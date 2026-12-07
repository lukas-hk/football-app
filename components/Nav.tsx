import Link from 'next/link';
import { Suspense } from 'react';
import SearchBox from '@/components/SearchBox';
import LeagueCapsules from '@/components/LeagueCapsules';
import { getLiveMatches } from '@/lib/football-api';

// 頂欄：深綠固定頂欄，左：獎盃 + 「球神」+ 標語；右：直播場數紅色藥丸（白點閃爍）。
// 直播數由伺服器經 /api/live 同源數據攞（快取 10 秒），取唔到就顯示「暫無直播」。
export default async function Nav() {
  let liveCount = 0;
  try { liveCount = (await getLiveMatches()).length; } catch { liveCount = 0; }
  return (
    <header className="sticky top-0 z-10">
      <div className="bg-header text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-3 py-3">
          <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2">
            <span className="text-xl leading-none" aria-hidden>🏆</span>
            <span className="flex flex-col leading-tight">
              <span className="text-xl font-extrabold">球神</span>
              <span className="text-[11px] text-white/70">本地 · 歐洲 · 全球足球</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${liveCount > 0 ? 'bg-live text-white' : 'bg-white/20 text-white'}`}>
              <span className={`inline-block h-2 w-2 rounded-full bg-white ${liveCount > 0 ? 'live-dot' : 'opacity-60'}`} />
              {liveCount > 0 ? <span className="tnum">{liveCount} 場直播中</span> : '暫無直播'}
            </span>
            <SearchBox />
            <Link href="/auth" className="shrink-0 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-header">登入 / 註冊</Link>
          </div>
        </div>
      </div>
      <Suspense fallback={<div className="h-9 bg-header" />}>
        <LeagueCapsules />
      </Suspense>
    </header>
  );
}
