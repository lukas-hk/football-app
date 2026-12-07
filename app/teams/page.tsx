import { getTeam, getCompetitionTeams } from '@/lib/football-api';
import { zhName } from '@/lib/player-names';
import { zhTeamName } from '@/lib/team-names';
import { POPULAR_TEAMS } from '@/lib/teams';
import TeamPicker from '@/components/TeamPicker';
import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';
import PlayerAvatar from '@/components/PlayerAvatar';
import SectionTitle from '@/components/SectionTitle';

// 球隊頁：先顯示英超 20 隊 + 其他熱門球隊選擇器，撳邊隊就睇邊隊；
// 亦支援舊有網址 ?id=球隊編號（例：阿仙奴 57、曼城 65、皇馬 86）。
export default async function TeamsPage({ searchParams }: { searchParams: { id?: string } }) {
  const idParam = searchParams.id;
  const id = idParam ? Number(idParam) : NaN;
  let team: any = null; let error = '';
  if (idParam) {
    try { team = await getTeam(id); } catch (e: any) { error = e.message; }
  }
  // 選擇器：英超 20 隊（API 名單，一個請求，已快取 1 小時）+ 其他熱門隊。
  let pickerTeams = POPULAR_TEAMS;
  try {
    const plTeams: any[] = await getCompetitionTeams('PL');
    const pl = plTeams.map((t: any) => {
      const zh = zhTeamName({ id: t.id, name: t.name, shortName: t.shortName });
      return { id: t.id, name: zh?.zh ?? t.shortName ?? t.name, nameEn: zh?.en ?? t.shortName ?? t.name, crest: t.crest ?? `https://crests.football-data.org/${t.id}.png` };
    });
    const plIds = new Set(pl.map((t) => t.id));
    pickerTeams = [...pl, ...POPULAR_TEAMS.filter((t) => !plIds.has(t.id))];
  } catch { /* 攞唔到英超名單時用預設熱門隊 */ }
  return (
    <div className="space-y-4">
      <SectionTitle>球隊</SectionTitle>
      <TeamPicker basePath="/teams" selectedId={Number.isNaN(id) ? undefined : id} teams={pickerTeams} />
      {error && <p className="rounded bg-amber-100 p-4 text-sm">未能載入球隊：{error}。請在上面選擇另一支球隊。</p>}
      {!idParam && !error && <p className="rounded bg-white p-4 text-sm text-gray-500">請在上面選擇一支球隊，查看陣容同球員。</p>}
      {team && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded bg-white p-4 shadow-sm">
            <TeamCrest src={team.crest} name={team.name} size={56} />
            <div>
              <h2 className="text-xl font-bold"><TeamName id={team.id} name={team.name} shortName={team.shortName} /></h2>
              <p className="text-sm text-gray-500">{team.area?.name} · 成立 {team.founded ?? '—'}</p>
              <p className="text-sm text-gray-500">主場：{team.venue ?? '—'} · 教練：{team.coach?.name ?? '—'}</p>
            </div>
          </div>
          <h3 className="font-bold">球員陣容</h3>
          <div className="grid gap-2 sm:grid-cols-2">{(team.squad ?? []).map((p: any) => <a key={p.id} href={`/players?id=${p.id}`} className="flex items-center gap-3 rounded bg-white p-3 shadow-sm"><PlayerAvatar name={p.name} size={36} /><span><span className="block font-medium">{zhName(p.name) ?? p.name}</span><span className="text-xs text-gray-500">{p.position ?? ''} · {p.nationality ?? ''}</span></span></a>)}</div>
        </div>
      )}
    </div>
  );
}
