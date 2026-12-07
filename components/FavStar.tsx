'use client';
import { useEffect, useState } from 'react';

// 關注星：撳一下關注 / 取消關注球隊，狀態存喺裝置本機（localStorage），
// 唔經伺服器；關注時星星填金色 #c98a00。球隊編號以 football-data.org id 計。
export const FAV_EVENT = 'qiushen-fav-change';
export function getFavTeamIds(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem('qiushen-fav-teams') ?? '[]') as number[]);
  } catch {
    return new Set();
  }
}

export default function FavStar({ teamId, teamName }: { teamId?: number | null; teamName: string }) {
  const [fav, setFav] = useState(false);
  useEffect(() => {
    if (teamId != null) setFav(getFavTeamIds().has(teamId));
  }, [teamId]);
  if (teamId == null) return <span className="w-5 text-center text-gray-300">☆</span>;
  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const set = getFavTeamIds();
    if (set.has(teamId!)) set.delete(teamId!);
    else set.add(teamId!);
    try {
      localStorage.setItem('qiushen-fav-teams', JSON.stringify([...set]));
    } catch { /* 本機儲存唔到就唔理 */ }
    setFav(set.has(teamId!));
    window.dispatchEvent(new Event(FAV_EVENT));
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={fav ? `取消關注 ${teamName}` : `關注 ${teamName}`}
      title={fav ? '已關注，撳一下取消' : '撳一下關注'}
      className="w-5 shrink-0 text-center text-lg leading-none"
    >
      <span className={fav ? 'text-gold' : 'text-gray-300'}>{fav ? '★' : '☆'}</span>
    </button>
  );
}
