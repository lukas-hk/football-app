'use client';
import { useEffect, useState } from 'react';
import MatchCard from '@/components/MatchCard';
import type { Match } from '@/lib/football-api';

// 實時頁：每 12 秒輪詢 /api/live 一次，有新賽果即更新比分與榜單，無需重新載入。
// football-data.org 免費版每分鐘 10 次請求，12 秒間隔 = 每分鐘 5 次，留有餘地。
// 所有時間一律香港時間（Asia/Hong_Kong）。
export default function LivePage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [updated, setUpdated] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    try {
      const r = await fetch('/api/live');
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || '載入失敗');
      setMatches(j.matches ?? []);
      setUpdated(new Date().toLocaleTimeString('zh-HK', { timeZone: 'Asia/Hong_Kong' }));
      setError('');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
    const t = setInterval(load, 12000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-extrabold text-ink">
        即時賽事{' '}
        <span className="text-sm font-normal text-muted">
          每 12 秒自動更新 · 香港時間{updated ? `上次更新 ${updated}` : ''}
        </span>
      </h1>
      {error && (
        <div className="rounded-xl bg-amber-100 p-4 text-sm">
          <p>未能載入即時數據：{error}</p>
          <button onClick={() => { setLoading(true); load(); }} className="mt-2 rounded bg-primary px-3 py-1.5 font-bold text-white">
            再試一次
          </button>
        </div>
      )}
      {loading && (
        <div className="space-y-2" aria-label="載入中">
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white p-4 shadow-sm">
              <div className="h-3 w-24 rounded bg-gray-200" />
              <div className="mt-3 h-5 w-3/4 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      )}
      {!loading && !error && matches.length === 0 && (
        <p className="rounded-xl bg-white p-4 text-sm text-muted shadow-sm">目前沒有進行中的賽事。</p>
      )}
      {matches.map((m) => (
        <MatchCard key={m.id} m={m} />
      ))}
    </div>
  );
}
