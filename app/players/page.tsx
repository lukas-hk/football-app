import { getPerson } from '@/lib/football-api';
// 球員頁：/players?id=…（football-data.org 球員編號）
export default async function PlayersPage({ searchParams }: { searchParams: { id?: string } }) {
  const id = searchParams.id;
  if (!id) return <div className="rounded bg-white p-4">請在球隊頁撳球員名稱進入，或在網址加 ?id=球員編號。</div>;
  try {
    const p: any = await getPerson(Number(id));
    return (<div className="rounded bg-white p-4 shadow-sm"><h1 className="text-xl font-bold">{p.name}</h1><p className="text-sm text-gray-500">{p.position} · {p.nationality} · 出生 {p.dateOfBirth}</p><p className="mt-2 text-sm">現效力：{p.currentTeam?.name ?? '—'}</p></div>);
  } catch (e: any) { return <p className="rounded bg-amber-100 p-4 text-sm">未能載入球員：{e.message}</p>; }
}
