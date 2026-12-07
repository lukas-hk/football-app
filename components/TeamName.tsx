import { zhTeamName } from '@/lib/team-names';

// 球隊名顯示：中文名為主，英文短名細灰字於旁；
// 無中文對照時直接顯示英文原名（不作翻譯）。
export default function TeamName({ id, name, shortName }: { id?: number | null; name?: string | null; shortName?: string | null }) {
  const m = zhTeamName({ id, name, shortName });
  const fallback = shortName ?? name ?? '—';
  if (!m) return <span>{fallback}</span>;
  return (
    <span>
      <span className="font-medium">{m.zh}</span>
      <span className="ml-1 text-xs text-gray-400">{m.en}</span>
    </span>
  );
}
