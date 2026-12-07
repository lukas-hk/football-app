import Link from 'next/link';
import { POPULAR_TEAMS, type PopularTeam } from '@/lib/teams';
import TeamCrest from '@/components/TeamCrest';

// 熱門球隊選擇器：用於球隊頁及球員頁，撳邊隊就去邊隊。
// 可傳入 teams 覆蓋預設清單（例：球隊頁傳入英超 20 隊 + 其他熱門隊）。
export default function TeamPicker({ basePath, selectedId, teams }: { basePath: '/teams' | '/players'; selectedId?: number; teams?: PopularTeam[] }) {
  const list = teams ?? POPULAR_TEAMS;
  return (
    <div>
      <h2 className="mb-2 font-bold">選擇球隊</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((t) => {
          const href = basePath === '/teams' ? `/teams?id=${t.id}` : `/players?teamId=${t.id}`;
          const selected = selectedId === t.id;
          return (
            <Link
              key={t.id}
              href={href}
              className={`flex items-center gap-2 rounded bg-white p-3 shadow-sm ${selected ? 'ring-2 ring-primary' : ''}`}
            >
              <TeamCrest src={t.crest} name={t.name} size={32} />
              <span className="text-sm"><span className="block font-medium">{t.name}</span><span className="text-xs text-gray-400">{t.nameEn}</span></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
