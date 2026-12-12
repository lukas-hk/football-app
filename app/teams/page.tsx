import { getTeam, getCompetitionTeams } from '@/lib/football-api';
import { positionZh, nationalityZh } from '@/lib/player-meta';
import { zhName } from '@/lib/player-names';
import { zhTeamName } from '@/lib/team-names';
import { POPULAR_TEAMS } from '@/lib/teams';
import TeamPicker from '@/components/TeamPicker';
import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';
import PlayerAvatar from '@/components/PlayerAvatar';
import ScrollToDetail from '@/components/ScrollToDetail';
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
      <p className="rounded bg-white p-3 text-sm text-muted shadow-sm">👆 撳上面任何一張球隊卡，就可以睇嗰隊嘅陣容同球員；撳球員名可以再入球員詳情。想直接搵球員，可以去 <a href="/players" className="font-bold text-primary underline">球員名錄 →</a></p>
      <TeamPicker basePath="/teams" selectedId={Number.isNaN(id) ? undefined : id} teams={pickerTeams} />
      {error && <p className="rounded bg-amber-100 p-4 text-sm">未能載入球隊：{error}。請在上面選擇另一支球隊。</p>}
      {!idParam && !error && <p className="rounded bg-white p-4 text-sm text-gray-500">請在上面選擇一支球隊，查看陣容同球員。</p>}
      {team && (
        <div id="team-detail" className="scroll-mt-28 space-y-4">
          <ScrollToDetail targetId="team-detail" />
          <p className="rounded bg-primary p-3 text-sm font-bold text-white shadow-sm">✓ 已選擇：{zhTeamName({ id: team.id, name: team.name, shortName: team.shortName })?.zh ?? team.shortName ?? team.name} — 詳情喺下面 ↓</p>
          <div className="flex items-center gap-3 rounded bg-white p-4 shadow-sm">
            <TeamCrest src={team.crest} name={team.name} size={56} />
            <div>
              <h2 className="text-xl font-bold"><TeamName id={team.id} name={team.name} shortName={team.shortName} /></h2>
              <p className="text-sm text-gray-500">{team.area?.name} · 成立 {team.founded ?? '—'}</p>
              <p className="text-sm text-gray-500">主場：{team.venue ?? '—'} · 教練：{team.coach?.name ?? '—'}</p>
            </div>
          </div>
          <h3 className="font-bold">球員陣容 <span className="text-xs font-normal text-muted">— 撳球員名睇詳情 ›</span></h3>
          <div className="grid gap-2 sm:grid-cols-2">{(team.squad ?? []).map((p: any) => <a key={p.id} href={`/players?id=${p.id}`} aria-label={`睇${zhName(p.name) ?? p.name}球員詳情`} className="flex min-h-[52px] items-center gap-3 rounded bg-white p-3 shadow-sm active:bg-green-50"><PlayerAvatar name={p.name} size={36} /><span className="min-w-0 flex-1"><span className="block truncate font-medium text-primary">{zhName(p.name) ?? p.name}</span><span className="text-xs text-gray-500">{positionZh(p.position)} · {nationalityZh(p.nationality)}</span></span><span className="shrink-0 text-lg font-bold text-primary" aria-hidden>›</span></a>)}</div>
        </div>
      )}
    </div>
  );
}
