import { getTeam } from '@/lib/football-api';
// 球隊頁：/teams?id=57（阿仙奴示例）。輸入球隊 ID 即可查閱。
export default async function TeamsPage({ searchParams }: { searchParams: { id?: string } }) {
  const id = Number(searchParams.id ?? 57);
  let team: any = null; let error = '';
  try { team = await getTeam(id); } catch (e: any) { error = e.message; }
  if (error) return <p className="rounded bg-amber-100 p-4 text-sm">未能載入球隊：{error}。請在網址加 ?id=球隊編號（例：阿仙奴 57、曼城 65、皇馬 86）。</p>;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">{team.name} <span className="text-sm font-normal text-gray-500">{team.area?.name} · 成立 {team.founded ?? '—'}</span></h1>
      <p className="text-sm text-gray-500">主場：{team.venue ?? '—'} · 教練：{team.coach?.name ?? '—'}</p>
      <h2 className="font-bold">球員陣容</h2>
      <div className="grid gap-2 sm:grid-cols-2">{(team.squad ?? []).map((p: any) => <a key={p.id} href={`/players?id=${p.id}`} className="rounded bg-white p-3 shadow-sm">{p.name} <span className="text-xs text-gray-500">{p.position ?? ''} · {p.nationality ?? ''}</span></a>)}</div>
    </div>
  );
}
