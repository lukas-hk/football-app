'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { CAPSULE_LEAGUES } from '@/lib/leagues';

// 頂部聯賽膠囊列：半透明白底膠囊，綠底上橫向捲動；
// 選中 = 白底深綠字；右緣有淡出提示，話俾用戶知可以向左掃。
export default function LeagueCapsules() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selected = (pathname === '/leagues' || pathname === '/data') ? searchParams.get('code') : null;
  return (
    <div className="relative bg-header">
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-3 py-2">
        {CAPSULE_LEAGUES.map((l) => {
          const active = selected === l.code;
          return (
            <Link
              key={l.code}
              href={`/leagues?code=${l.code}`}
              className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold transition-colors ${
                active ? 'bg-white text-header' : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              {l.name}
            </Link>
          );
        })}
      </div>
      {/* 右緣淡出，提示可以橫掃 */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-header to-transparent" aria-hidden />
    </div>
  );
}
