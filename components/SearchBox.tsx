'use client';
import { useState } from 'react';
import Link from 'next/link';
import { SEARCHABLE_TEAMS } from '@/lib/team-names';
import { STAR_PLAYERS } from '@/lib/star-players';

// 頂部搜尋框：搜球隊（中文 / 英文）同球星（香港馬會式譯音 / 英文），
// 撳結果即去球隊頁 / 球員詳情頁。只搜有編號、可連去頁面的項目。
export default function SearchBox() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const needle = q.trim().toLowerCase();
  const teams = needle
    ? SEARCHABLE_TEAMS.filter((t) => t.zh.includes(q.trim()) || t.en.toLowerCase().includes(needle)).slice(0, 5)
    : [];
  const players = needle
    ? STAR_PLAYERS.filter((p) => p.zh.includes(q.trim()) || p.name.toLowerCase().includes(needle)).slice(0, 5)
    : [];
  const hasResults = teams.length > 0 || players.length > 0;
  return (
    <div className="relative hidden sm:block">
      <input
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        placeholder="搜球隊 / 球員…"
        className="w-48 rounded-full px-3 py-1.5 text-sm text-gray-800 placeholder:text-gray-400"
      />
      {open && needle && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded bg-white p-2 text-gray-800 shadow-lg">
          {!hasResults && <p className="p-2 text-sm text-gray-500">搵唔到相關球隊 / 球星（球星只收錄精選球員）。</p>}
          {teams.map((t) => (
            <Link key={t.id} href={`/teams?id=${t.id}`} className="block rounded px-2 py-1.5 text-sm hover:bg-gray-100">
              {t.zh} <span className="text-xs text-gray-400">{t.en}</span> <span className="text-xs text-gray-400">· 球隊</span>
            </Link>
          ))}
          {players.map((p) => (
            <Link key={p.id} href={`/players?id=${p.id}`} className="block rounded px-2 py-1.5 text-sm hover:bg-gray-100">
              {p.zh} <span className="text-xs text-gray-400">{p.name}</span> <span className="text-xs text-gray-400">· 球員</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
