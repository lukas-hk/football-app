import { getPerson, getTeam } from '@/lib/football-api';
import TeamPicker from '@/components/TeamPicker';
import TeamCrest from '@/components/TeamCrest';
import PlayerAvatar from '@/components/PlayerAvatar';

// 球員頁：
// ?id=球員編號 → 球員詳情；
// ?teamId=球隊編號 → 該隊陣容列表（撳球員入詳情）；
// 無參數 → 先顯示球隊選擇器。
export default async function PlayersPage({ searchParams }: { searchParams: { id?: string; teamId?: string } }) {
  const { id, teamId } = searchParams;

  if (id) {
    try {
      const p: any = await getPerson(Number(id));
      return (
        <div className="rounded bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <PlayerAvatar name={p.name} size={64} />
            <div>
              <h1 className="text-xl font-bold">{p.name}</h1>
              <p className="text-sm text-gray-500">{p.position} · {p.nationality} · 出生 {p.dateOfBirth}</p>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm">現效力：<TeamCrest src={p.currentTeam?.crest} name={p.currentTeam?.name ?? ''} size={24} />{p.currentTeam?.name ?? '—'}</p>
        </div>
      );
    } catch (e: any) { return <p className="rounded bg-amber-100 p-4 text-sm">未能載入球員：{e.message}</p>; }
  }

  if (teamId) {
    const team: any = await getTeam(Number(teamId)).catch((e: any) => null);
    if (!team) return <div className="space-y-4"><TeamPicker basePath="/players" selectedId={Number(teamId)} /><p className="rounded bg-amber-100 p-4 text-sm">未能載入該隊陣容，請選擇另一支球隊。</p></div>;
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">球員</h1>
        <TeamPicker basePath="/players" selectedId={Number(teamId)} />
        <div className="flex items-center gap-3 rounded bg-white p-4 shadow-sm">
          <TeamCrest src={team.crest} name={team.name} size={48} />
          <div><h2 className="text-lg font-bold">{team.name}</h2><p className="text-sm text-gray-500">撳球員查看詳情</p></div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">{(team.squad ?? []).map((p: any) => <a key={p.id} href={`/players?id=${p.id}`} className="flex items-center gap-3 rounded bg-white p-3 shadow-sm"><PlayerAvatar name={p.name} size={36} /><span><span className="block font-medium">{p.name}</span><span className="text-xs text-gray-500">{p.position ?? ''} · {p.nationality ?? ''}</span></span></a>)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">球員</h1>
      <TeamPicker basePath="/players" />
      <p className="rounded bg-white p-4 text-sm text-gray-500">請先選擇一支球隊，再撳球員查看詳情；或直接在網址加 ?id=球員編號。</p>
    </div>
  );
}
