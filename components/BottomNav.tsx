'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

// 底部導航（懂球帝式，手機友善，固定底部）：首頁 / 比賽 / 數據 / 圈子 / 我的。
// Lucide 風格描邊圖示；選中深綠，未選灰色；比賽頁有直播場數紅色角標。
function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className ?? 'h-5 w-5'} aria-hidden>
      <path d={d} />
    </svg>
  );
}

const ICONS: Record<string, string> = {
  home: 'M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  matches: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 0v20M2 12h20M5 5l14 14M19 5 5 19',
  data: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  circles: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z',
  me: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
};

const ITEMS = [
  { label: '首頁', href: '/', icon: 'home', match: (p: string) => p === '/' },
  { label: '比賽', href: '/matches', icon: 'matches', match: (p: string) => p.startsWith('/matches') || p.startsWith('/live'), badge: true },
  { label: '數據', href: '/data', icon: 'data', match: (p: string) => p.startsWith('/data') || p.startsWith('/leagues') },
  { label: '圈子', href: '/circles', icon: 'circles', match: (p: string) => p.startsWith('/circles') },
  { label: '我的', href: '/profile', icon: 'me', match: (p: string) => p.startsWith('/profile') || p.startsWith('/auth') },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [liveCount, setLiveCount] = useState(0);
  useEffect(() => {
    let on = true;
    async function load() {
      try {
        const r = await fetch('/api/live');
        const j = await r.json();
        if (on && r.ok) setLiveCount((j.matches ?? []).length);
      } catch { /* 角標取唔到就唔顯示 */ }
    }
    load();
    const t = setInterval(load, 60000);
    return () => { on = false; clearInterval(t); };
  }, []);
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-divider bg-white shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
      <div className="mx-auto grid max-w-3xl grid-cols-5">
        {ITEMS.map((it) => {
          const active = it.match(pathname);
          return (
            <Link key={it.href} href={it.href} className={`relative flex flex-col items-center py-2 text-xs ${active ? 'font-bold text-primary' : 'text-muted'}`}>
              <span className="relative">
                <Icon d={ICONS[it.icon]} />
                {it.badge && liveCount > 0 && (
                  <span className="tnum absolute -right-3 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-live px-1 text-[10px] font-bold text-white">
                    {liveCount}
                  </span>
                )}
              </span>
              <span className="mt-1">{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
