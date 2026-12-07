'use client';
import { useState } from 'react';

// 球員名錄搜尋框：即打即篩（中文譯名 / 英文原名 / 球隊名都得），
// 直接在已載入的名單上篩選，唔使再打 API。
export default function PlayerDirectorySearch({ total }: { total: number }) {
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(total);
  function onChange(v: string) {
    setQ(v);
    const needle = v.trim().toLowerCase();
    let count = 0;
    document.querySelectorAll<HTMLElement>('[data-player]').forEach((el) => {
      const hit = !needle || (el.dataset.search ?? '').toLowerCase().includes(needle);
      el.style.display = hit ? '' : 'none';
      if (hit) count += 1;
    });
    document.querySelectorAll<HTMLElement>('[data-team-group]').forEach((g) => {
      const anyVisible = Array.from(g.querySelectorAll<HTMLElement>('[data-player]')).some((el) => el.style.display !== 'none');
      g.style.display = anyVisible ? '' : 'none';
    });
    setShown(count);
  }
  return (
    <div className="rounded bg-white p-3 shadow-sm">
      <input
        value={q}
        onChange={(e) => onChange(e.target.value)}
        placeholder="搜尋球員（例：夏蘭特 / Haaland / 薩卡）"
        className="w-full rounded border px-3 py-2 text-sm"
      />
      <p className="mt-2 text-xs text-gray-500">顯示 {shown} / {total} 位英超球員 · 撳球員入詳情</p>
    </div>
  );
}
