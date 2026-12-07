import Link from 'next/link';
import { POPULAR_TEAMS } from '@/lib/teams';
import TeamCrest from '@/components/TeamCrest';

// 熱門球隊選擇器：用於球隊頁及球員頁，撳邊隊就去邊隊。
export default function TeamPicker({ basePath, selectedId }: { basePath: '/teams' | '/players'; selectedId?: number }) {
  return (
    <div>
      <h2 className="mb-2 font-bold">選擇球隊</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {POPULAR_TEAMS.map((t) => {
          const href = basePath === '/teams' ? `/teams?id=${t.id}` : `/players?teamId=${t.id}`;
          const selected = selectedId === t.id;
          return (
            <Link
              key={t.id}
              href={href}
              className={`flex items-center gap-2 rounded bg-white p-3 shadow-sm ${selected ? 'ring-2 ring-primary' : ''}`}
            >
              <TeamCrest src={t.crest} name={t.name} size={32} />
              <span className="text-sm font-medium">{t.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
