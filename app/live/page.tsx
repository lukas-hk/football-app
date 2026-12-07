'use client';
import { useEffect, useState } from 'react';
import MatchCard from '@/components/MatchCard';
import type { Match } from '@/lib/football-api';

// 實時頁：每 12 秒輪詢 /api/live 一次，有新賽果即更新比分與榜單，無需重新載入。
// football-data.org 免費版每分鐘 10 次請求，12 秒間隔 = 每分鐘 5 次，留有餘地。
export default function LivePage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [updated, setUpdated] = useState('');
  const [error, setError] = useState('');
  async function load() {
    try { const r = await fetch('/api/live'); const j = await r.json(); if (!r.ok) throw new Error(j.error || '載入失敗'); setMatches(j.matches ?? []); setUpdated(new Date().toLocaleTimeString('zh-HK')); setError(''); }
    catch (e: any) { setError(e.message); }
  }
  useEffect(() => { load(); const t = setInterval(load, 12000); return () => clearInterval(t); }, []);
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">即時賽事 <span className="text-sm font-normal text-gray-500">每 12 秒自動更新 · 上次更新 {updated}</span></h1>
      {error && <p className="rounded bg-amber-100 p-3 text-sm">未能載入即時數據：{error}（請檢查 API 金鑰或稍後再試）</p>}
      {!error && matches.length === 0 && <p className="rounded bg-white p-4">目前沒有進行中的賽事。</p>}
      {matches.map(m => <MatchCard key={m.id} m={m} />)}
    </div>
  );
}
