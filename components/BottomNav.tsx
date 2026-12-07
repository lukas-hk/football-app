'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// 底部導航（懂球帝式，手機友善，固定底部）：首頁 / 比賽 / 數據 / 圈子 / 我的。
const ITEMS = [
  { label: '首頁', href: '/', icon: '🏠', match: (p: string) => p === '/' },
  { label: '比賽', href: '/matches', icon: '⚽', match: (p: string) => p.startsWith('/matches') || p.startsWith('/live') },
  { label: '數據', href: '/data', icon: '📊', match: (p: string) => p.startsWith('/data') || p.startsWith('/leagues') },
  { label: '圈子', href: '/circles', icon: '💬', match: (p: string) => p.startsWith('/circles') },
  { label: '我的', href: '/profile', icon: '👤', match: (p: string) => p.startsWith('/profile') || p.startsWith('/auth') },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 border-t bg-white shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
      <div className="mx-auto grid max-w-5xl grid-cols-5">
        {ITEMS.map((it) => {
          const active = it.match(pathname);
          return (
            <Link key={it.href} href={it.href} className={`flex flex-col items-center py-2 text-xs ${active ? 'font-bold text-primary' : 'text-gray-500'}`}>
              <span className="text-lg leading-none">{it.icon}</span>
              <span className="mt-1">{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
