import Link from 'next/link';
import { SAMPLE_CIRCLE_POSTS } from '@/lib/sample-data';
import TeamCrest from '@/components/TeamCrest';

// 圈子（懂球帝式社區）：按球會 / 聯賽分類，睇帖、討論。
// 現階段帖文為已標示的示範內容；正式開通後由 Supabase circle_posts 表提供
//（見 supabase/circle-posts.sql），登入後可發帖。
const CIRCLES = [
  { id: 'arsenal', name: '阿仙奴', en: 'Arsenal', teamId: 57, desc: '槍手球迷吹水區' },
  { id: 'mancity', name: '曼城', en: 'Man City', teamId: 65, desc: '藍月亮討論區' },
  { id: 'liverpool', name: '利物浦', en: 'Liverpool', teamId: 64, desc: '紅軍球迷會' },
  { id: 'realmadrid', name: '皇家馬德里', en: 'Real Madrid', teamId: 86, desc: '白衣軍團' },
  { id: 'barcelona', name: '巴塞隆拿', en: 'Barcelona', teamId: 81, desc: '魯營球迷區' },
  { id: 'bayern', name: '拜仁慕尼黑', en: 'Bayern', teamId: 5, desc: '南部之星' },
  { id: 'hkfootball', name: '香港足球', en: 'HK Football', teamId: null, desc: '港超聯、港足吹水區' },
  { id: 'premierleague', name: '英超', en: 'Premier League', teamId: null, desc: '英超綜合討論' },
] as const;

export default function CirclesPage({ searchParams }: { searchParams: { c?: string } }) {
  const circle = CIRCLES.find((c) => c.id === searchParams.c);
  if (circle) {
    const posts = SAMPLE_CIRCLE_POSTS[circle.id] ?? [];
    return (
      <div className="space-y-4">
        <Link href="/circles" className="text-sm text-primary">← 返回圈子</Link>
        <div className="flex items-center gap-3 rounded bg-white p-4 shadow-sm">
          <TeamCrest src={circle.teamId ? `https://crests.football-data.org/${circle.teamId}.png` : null} name={circle.en} size={48} />
          <div><h1 className="text-xl font-bold">{circle.name}圈子</h1><p className="text-sm text-gray-500">{circle.desc}</p></div>
        </div>
        <p className="text-xs text-amber-700">⚠️ 以下帖文為示範內容；登入後可發帖，待資料庫開通（見 supabase/circle-posts.sql）。</p>
        <div className="space-y-2">
          {posts.map((p) => (
            <article key={p.id} className="rounded bg-white p-4 shadow-sm">
              <h2 className="font-bold">{p.title}</h2>
              <p className="mt-1 text-sm text-gray-600">{p.body}</p>
              <p className="mt-2 text-xs text-gray-500">{p.author} · {p.time} · 👍 {p.likes} · 💬 {p.comments}</p>
            </article>
          ))}
          {posts.length === 0 && <p className="rounded bg-white p-4 text-sm text-gray-500">呢個圈子暫未有帖文。</p>}
        </div>
        <Link href="/auth" className="block rounded bg-primary p-3 text-center text-sm font-bold text-white">登入後發帖</Link>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">圈子</h1>
      <p className="text-sm text-gray-500">按球會 / 聯賽分類，入圈吹水、討論戰術。撳入圈子睇帖。</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {CIRCLES.map((c) => (
          <Link key={c.id} href={`/circles?c=${c.id}`} className="flex items-center gap-3 rounded bg-white p-4 shadow-sm">
            <TeamCrest src={c.teamId ? `https://crests.football-data.org/${c.teamId}.png` : null} name={c.en} size={40} />
            <span>
              <span className="block font-bold">{c.name}圈子 <span className="text-xs font-normal text-gray-400">{c.en}</span></span>
              <span className="text-xs text-gray-500">{c.desc} · {(SAMPLE_CIRCLE_POSTS[c.id] ?? []).length} 個示範帖</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
