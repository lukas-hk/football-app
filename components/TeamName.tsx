import Link from 'next/link';
import { zhTeamName } from '@/lib/team-names';

// 球隊名顯示：中文名為主，英文短名細灰字於旁；
// 無中文對照時直接顯示英文原名（不作翻譯）。
// link=true 時整個球隊名係一條去球隊頁的連結（/teams?id=），
// 預設 false（例如 MatchCard 本身已經係一條連結，唔可以再巢狀連結）。
export default function TeamName({ id, name, shortName, link }: { id?: number | null; name?: string | null; shortName?: string | null; link?: boolean }) {
  const m = zhTeamName({ id, name, shortName });
  const fallback = shortName ?? name ?? '—';
  const inner = !m ? (
    <span>{fallback}</span>
  ) : (
    <span>
      <span className="font-medium">{m.zh}</span>
      <span className="ml-1 text-xs text-gray-400">{m.en}</span>
    </span>
  );
  if (link && id) {
    return (
      <Link href={`/teams?id=${id}`} className="text-primary hover:underline" aria-label={`睇${m?.zh ?? fallback}球隊詳情`}>
        {inner}
      </Link>
    );
  }
  return inner;
}
