import Link from 'next/link';
import { POPULAR_TEAMS, type PopularTeam } from '@/lib/teams';
import TeamCrest from '@/components/TeamCrest';

// 熱門球隊選擇器：用於球隊頁及球員頁，撳邊隊就去邊隊。
// 每張卡本身就係一條真連結（<a>），成張卡都撳得，
// 有「›」同「撳入詳情」提示，等手機用戶一眼就知撳得。
// 可傳入 teams 覆蓋預設清單（例：球隊頁傳入英超 20 隊 + 其他熱門隊）。
export default function TeamPicker({ basePath, selectedId, teams }: { basePath: '/teams' | '/players'; selectedId?: number; teams?: PopularTeam[] }) {
  const list = teams ?? POPULAR_TEAMS;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-bold">選擇球隊</h2>
        <span className="text-xs text-muted">👆 撳球隊卡睇詳情</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((t) => {
          const href = basePath === '/teams' ? `/teams?id=${t.id}` : `/players?teamId=${t.id}`;
          const selected = selectedId === t.id;
          return (
            <Link
              key={t.id}
              href={href}
              aria-label={`睇${t.name}詳情`}
              aria-current={selected ? 'true' : undefined}
              className={`flex min-h-[52px] items-center gap-2 rounded bg-white p-3 shadow-sm active:bg-green-50 ${selected ? 'ring-2 ring-primary' : ''}`}
            >
              <TeamCrest src={t.crest} name={t.name} size={32} />
              <span className="min-w-0 flex-1 text-sm">
                <span className="block truncate font-medium">{t.name}</span>
                <span className="block truncate text-xs text-gray-400">{t.nameEn}</span>
              </span>
              <span className="shrink-0 text-lg font-bold text-primary" aria-hidden>{selected ? '✓' : '›'}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
