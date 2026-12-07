'use client';
import { useEffect, useRef, useState } from 'react';
import StandingsTable, { type Row } from '@/components/StandingsTable';
import { getFavTeamIds, FAV_EVENT } from '@/components/FavStar';

// 積分榜即時更新：每 15 秒向 /api/standings 取一次，
// 積分有變的行閃一下（row-flash）；取唔到就保留舊榜並顯示提示，唔會清空畫面。
// 另設「只看關注」開關，撳星關注的球隊會喺呢度篩出嚟。
export default function StandingsLive({ code, initialRows, note }: { code: string; initialRows: Row[]; note?: string }) {
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const [favOnly, setFavOnly] = useState(false);
  const [favIds, setFavIds] = useState<Set<number>>(new Set());
  const [error, setError] = useState('');
  const prevRef = useRef<Map<string, number>>(new Map(initialRows.map((r) => [r.team, r.points])));
  const [updated, setUpdated] = useState('');

  useEffect(() => {
    setFavIds(getFavTeamIds());
    const onFav = () => setFavIds(getFavTeamIds());
    window.addEventListener(FAV_EVENT, onFav);
    return () => window.removeEventListener(FAV_EVENT, onFav);
  }, []);

  useEffect(() => {
    let on = true;
    async function load() {
      try {
        const r = await fetch(`/api/standings?code=${code}`);
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || '載入失敗');
        if (!on || !Array.isArray(j.table)) return;
        const next: Row[] = j.table.map((t: any) => ({
          team: t.team.shortName ?? t.team.name,
          teamId: t.team.id ?? null,
          shortName: t.team.shortName ?? null,
          crest: t.team.crest ?? null,
          played: t.playedGames,
          won: t.won,
          drawn: t.draw,
          lost: t.lost,
          gf: t.goalsFor,
          ga: t.goalsAgainst,
          gd: t.goalDifference,
          points: t.points,
        }));
        const changed = new Set<string>();
        for (const row of next) {
          const prev = prevRef.current.get(row.team);
          if (prev != null && prev !== row.points) changed.add(row.team);
        }
        prevRef.current = new Map(next.map((x) => [x.team, x.points]));
        setRows(next);
        setError('');
        setUpdated(new Date().toLocaleTimeString('zh-HK', { timeZone: 'Asia/Hong_Kong' }));
        if (changed.size > 0) {
          setFlash(changed);
          setTimeout(() => on && setFlash(new Set()), 2000);
        }
      } catch (e: any) {
        if (on) setError(e.message);
      }
    }
    const t = setInterval(load, 15000);
    return () => {
      on = false;
      clearInterval(t);
    };
  }, [code]);

  const visible = favOnly ? rows.filter((r) => r.teamId != null && favIds.has(r.teamId)) : rows;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <span>每 15 秒自動更新{updated ? ` · 香港時間上次更新 ${updated}` : ''}</span>
        <button
          type="button"
          onClick={() => setFavOnly(!favOnly)}
          className={`ml-auto rounded-full px-3 py-1 font-bold ${favOnly ? 'bg-gold text-white' : 'bg-white text-ink shadow-sm'}`}
        >
          {favOnly ? '★ 只看關注' : '☆ 只看關注'}
        </button>
      </div>
      {error && <p className="rounded-xl bg-amber-100 p-3 text-sm">即時更新暫時失敗（顯示上次成功載入的榜）：{error}</p>}
      {favOnly && visible.length === 0 && (
        <p className="rounded-xl bg-white p-4 text-sm text-muted shadow-sm">
          未關注任何球隊 — 喺積分榜撳球隊旁邊的 ☆ 即可關注。
        </p>
      )}
      <StandingsTable rows={visible} note={note} flashIds={flash} />
    </div>
  );
}
