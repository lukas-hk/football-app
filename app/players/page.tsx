import { getPerson, getPersonMatches, getTeam, getCompetitionTeams } from '@/lib/football-api';
import { positionZh, nationalityZh } from '@/lib/player-meta';
import { zhName } from '@/lib/player-names';
import { zhTeamName } from '@/lib/team-names';
import { getStarPlayer } from '@/lib/star-players';
import { hkDate } from '@/lib/time';
import { competitionZh } from '@/lib/leagues';
import TeamPicker from '@/components/TeamPicker';
import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';
import PlayerAvatar from '@/components/PlayerAvatar';
import PlayerDirectorySearch from '@/components/PlayerDirectorySearch';
import SectionTitle from '@/components/SectionTitle';

function ageFromDob(dob?: string): string {
  if (!dob) return '—';
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return '—';
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age -= 1;
  return `${age} 歲`;
}

// 球員頁（懂球帝式球員檔案）：
// ?id=球員編號 → 球員詳情（藍色頭卡 + 分頁）；
// ?teamId=球隊編號 → 該隊陣容列表（撳球員入詳情）；
// 無參數 → 先顯示球隊選擇器。
const TABS = ['動態', '數據', '比賽', '資料'] as const;

export default async function PlayersPage({ searchParams }: { searchParams: { id?: string; teamId?: string; tab?: string } }) {
  const { id, teamId } = searchParams;

  if (id) {
    const tab = TABS.includes(searchParams.tab as any) ? (searchParams.tab as (typeof TABS)[number]) : '數據';
    try {
      const p: any = await getPerson(Number(id));
      const curated = getStarPlayer(Number(id));
      const zh = curated?.zh ?? zhName(p.name);
      const age = ageFromDob(p.dateOfBirth);
      const tabHref = (t: string) => `/players?id=${id}&tab=${t}`;
      let matches: any[] = [];
      let matchesError = false;
      if (tab === '比賽') {
        try { matches = await getPersonMatches(Number(id)); } catch { matchesError = true; }
      }
      return (
        <div className="space-y-4">
          {/* 藍色頭卡：大圓頭像 + 中文名 / 英文名 + 國籍 + 球隊 + 號碼 + 位置 */}
          <div className="rounded-lg bg-blue-700 p-4 text-white shadow-sm">
            <div className="flex items-center gap-4">
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white text-3xl font-bold text-blue-700">
                {(p.name ?? '?').trim().charAt(0)}
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold">{zh ?? p.name}</h1>
                {zh && <p className="text-sm text-blue-200">{p.name}</p>}
                <p className="mt-1 text-sm text-blue-100">{nationalityZh(p.nationality) || '—'} · {positionZh(p.position) || '—'}</p>
                <p className="mt-1 flex items-center gap-2 text-sm">
                  <TeamCrest src={p.currentTeam?.crest} name={p.currentTeam?.name ?? ''} size={24} />
                  <TeamName id={p.currentTeam?.id} name={p.currentTeam?.name} shortName={p.currentTeam?.shortName} />
                  {p.shirtNumber != null && <span className="rounded bg-white/20 px-2 py-0.5 text-xs">{p.shirtNumber} 號</span>}
                </p>
              </div>
            </div>
            {/* 年齡 | 球隊 / 號碼 | 位置 */}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded bg-white/10 p-2"><div className="text-xs text-blue-200">年齡</div><div className="font-bold">{age}</div></div>
              <div className="rounded bg-white/10 p-2"><div className="text-xs text-blue-200">球隊 / 號碼</div><div className="truncate font-bold"><TeamName id={p.currentTeam?.id} name={p.currentTeam?.name} shortName={p.currentTeam?.shortName} />{p.shirtNumber != null ? ` · ${p.shirtNumber} 號` : ''}</div></div>
              <div className="rounded bg-white/10 p-2"><div className="text-xs text-blue-200">位置</div><div className="font-bold">{positionZh(p.position) || '—'}</div></div>
            </div>
          </div>

          {/* 分頁：動態 / 數據 / 比賽 / 資料（數據為預設） */}
          <div className="flex gap-1 rounded bg-white p-1 shadow-sm">
            {TABS.map((t) => (
              <a key={t} href={tabHref(t)} className={`flex-1 rounded px-2 py-2 text-center text-sm font-bold ${t === tab ? 'bg-primary text-white' : 'text-gray-600'}`}>{t}</a>
            ))}
          </div>

          {tab === '動態' && (
            <div className="rounded bg-white p-4 text-sm text-gray-500 shadow-sm">暫未有動態數據。</div>
          )}

          {tab === '數據' && (
            <div className="rounded bg-white p-4 shadow-sm">
              {curated ? (
                <>
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-gray-500"><th className="py-2">賽季</th><th>球隊</th><th>出場</th><th>入球</th><th>助攻</th><th>黃牌/紅牌</th></tr></thead>
                    <tbody>
                      {curated.seasons.map((s) => (
                        <tr key={s.season} className="border-b">
                          <td className="py-2">{s.season}</td>
                          <td><span className="flex items-center gap-2"><TeamCrest src={s.teamId ? `https://crests.football-data.org/${s.teamId}.png` : null} name={s.teamEn} size={22} /><TeamName link id={s.teamId} name={s.teamEn} shortName={s.teamEn} /></span></td>
                          <td>{s.apps ?? '—'}</td>
                          <td className="font-bold">{s.goals ?? '—'}</td>
                          <td>{s.assists ?? '—'}</td>
                          <td>{s.yellow ?? '—'} / {s.red ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-3 text-xs text-gray-500">數據來源：{curated.source}，截至 {curated.asOf}，聯賽數據，僅供參考（非即時自動更新）。</p>
                </>
              ) : (
                <>
                  <p className="mb-3 text-xs text-amber-700">⚠️ 部分數據未由免費數據源提供，以下「—」並非 0，而是未有數據。</p>
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left text-gray-500"><th className="py-2">賽季</th><th>球隊</th><th>出場/首發</th><th>入球</th><th>助攻</th><th>黃牌/紅牌</th></tr></thead>
                    <tbody>
                      <tr className="border-b">
                        <td className="py-2">2026/27</td>
                        <td><span className="flex items-center gap-2"><TeamCrest src={p.currentTeam?.crest} name={p.currentTeam?.name ?? ''} size={22} /><TeamName link id={p.currentTeam?.id} name={p.currentTeam?.name} shortName={p.currentTeam?.shortName} /></span></td>
                        <td>—</td><td>—</td><td>—</td><td>—</td>
                      </tr>
                    </tbody>
                  </table>
                </>
              )}
            </div>
          )}

          {tab === '比賽' && (
            <div className="space-y-2">
              {matchesError || matches.length === 0 ? (
                <div className="rounded bg-white p-4 text-sm text-gray-500 shadow-sm">暫未有比賽數據（免費數據源未提供此球員的比賽紀錄）。</div>
              ) : (
                matches.slice(0, 10).map((m: any) => (
                  <div key={m.id} className="rounded bg-white p-3 text-sm shadow-sm">
                    <div className="text-xs text-gray-500">{competitionZh(m.competition?.code, m.competition?.name)} · 香港時間 {hkDate(m.utcDate)}</div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="flex items-center gap-2"><TeamCrest src={m.homeTeam?.crest} name={m.homeTeam?.name ?? ''} size={20} /><TeamName id={m.homeTeam?.id} name={m.homeTeam?.name} shortName={m.homeTeam?.shortName} /></span>
                      <b>{m.score?.fullTime?.home ?? '-'} : {m.score?.fullTime?.away ?? '-'}</b>
                      <span className="flex items-center gap-2"><TeamName id={m.awayTeam?.id} name={m.awayTeam?.name} shortName={m.awayTeam?.shortName} /><TeamCrest src={m.awayTeam?.crest} name={m.awayTeam?.name ?? ''} size={20} /></span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === '資料' && (
            <div className="rounded bg-white p-4 text-sm shadow-sm">
              <dl className="space-y-2">
                <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">全名</dt><dd className="font-medium">{p.name}</dd></div>
                {zh && <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">中文名</dt><dd className="font-medium">{zh}</dd></div>}
                <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">出生日期</dt><dd className="font-medium">{p.dateOfBirth ?? '—'}</dd></div>
                <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">年齡</dt><dd className="font-medium">{age}</dd></div>
                <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">國籍</dt><dd className="font-medium">{nationalityZh(p.nationality) || '—'}</dd></div>
                <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">位置</dt><dd className="font-medium">{positionZh(p.position) || '—'}</dd></div>
                <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">現效力球隊</dt><dd className="flex items-center gap-2 font-medium"><TeamCrest src={p.currentTeam?.crest} name={p.currentTeam?.name ?? ''} size={20} /><TeamName link id={p.currentTeam?.id} name={p.currentTeam?.name} shortName={p.currentTeam?.shortName} /></dd></div>
                <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">球衣號碼</dt><dd className="font-medium">{p.shirtNumber ?? '—'}</dd></div>
                {curated && (
                  <>
                    <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">身高</dt><dd className="font-medium">{curated.heightCm ? `${curated.heightCm} cm` : '—'}</dd></div>
                    <div className="flex justify-between border-b pb-2"><dt className="text-gray-500">體重</dt><dd className="font-medium">{curated.weightKg ? `${curated.weightKg} kg` : '—'}</dd></div>
                    <div className="flex justify-between"><dt className="text-gray-500">身價</dt><dd className="font-medium">{curated.marketValueEurM ? `€${curated.marketValueEurM}M${curated.marketValueAsOf ? `（${curated.marketValueAsOf}）` : ''}` : '—'}</dd></div>
                  </>
                )}
              </dl>
              {curated ? (
                <p className="mt-3 text-xs text-gray-500">數據來源：{curated.source}，截至 {curated.asOf}，僅供參考（非即時自動更新）。中文名為香港馬會式粵語譯音。</p>
              ) : (
                <p className="mt-3 text-xs text-amber-700">⚠️ 身高、體重、身價等數據未由免費數據源提供，此處不作估算。中文名為香港馬會式粵語譯音。</p>
              )}
            </div>
          )}
        </div>
      );
    } catch (e: any) { return <p className="rounded bg-amber-100 p-4 text-sm">未能載入球員：{e.message}</p>; }
  }

  if (teamId) {
    const team: any = await getTeam(Number(teamId)).catch(() => null);
    if (!team) return <div className="space-y-4"><TeamPicker basePath="/players" selectedId={Number(teamId)} /><p className="rounded bg-amber-100 p-4 text-sm">未能載入該隊陣容，請選擇另一支球隊。</p></div>;
    return (
      <div className="space-y-4">
        <SectionTitle>球員</SectionTitle>
        <TeamPicker basePath="/players" selectedId={Number(teamId)} />
        <div className="flex items-center gap-3 rounded bg-white p-4 shadow-sm">
          <TeamCrest src={team.crest} name={team.name} size={48} />
          <div><h2 className="text-lg font-bold"><TeamName id={team.id} name={team.name} shortName={team.shortName} /></h2><p className="text-sm text-gray-500">撳球員查看詳情</p></div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">{(team.squad ?? []).map((p: any) => <a key={p.id} href={`/players?id=${p.id}`} aria-label={`睇${zhName(p.name) ?? p.name}球員詳情`} className="flex min-h-[52px] items-center gap-3 rounded bg-white p-3 shadow-sm active:bg-green-50"><PlayerAvatar name={p.name} size={36} /><span className="min-w-0 flex-1"><span className="block truncate font-medium text-primary">{zhName(p.name) ?? p.name}</span><span className="text-xs text-gray-500">{positionZh(p.position)} · {nationalityZh(p.nationality)}</span></span><span className="shrink-0 text-lg font-bold text-primary" aria-hidden>›</span></a>)}</div>
      </div>
    );
  }

  // 無參數 → 英超全部球員名錄（一個 API 請求攞晒 20 隊陣容，已快取 1 小時）：
  // 球隊選擇器 + 即打即篩搜尋框 + 按球隊分組的全部球員。
  try {
    const plTeams: any[] = await getCompetitionTeams('PL');
    const groups = plTeams.map((t: any) => {
      const zh = zhTeamName({ id: t.id, name: t.name, shortName: t.shortName });
      return {
        id: t.id,
        zh: zh?.zh ?? t.shortName ?? t.name,
        en: zh?.en ?? t.shortName ?? t.name,
        crest: t.crest ?? `https://crests.football-data.org/${t.id}.png`,
        squad: (t.squad ?? []).map((p: any) => ({
          id: p.id,
          name: p.name,
          zh: zhName(p.name),
          position: p.position ?? '',
          nationality: p.nationality ?? '',
          shirtNumber: p.shirtNumber ?? null,
        })),
      };
    });
    const total = groups.reduce((n, g) => n + g.squad.length, 0);
    const pickerTeams = groups.map((g) => ({ id: g.id, name: g.zh, nameEn: g.en, crest: g.crest }));
    return (
      <div className="space-y-4">
        <SectionTitle>球員 <span className="text-sm font-normal text-muted">英超全部球員名錄</span></SectionTitle>
        <p className="rounded bg-white p-3 text-sm text-muted shadow-sm">👆 撳上面任何一隊，睇嗰隊嘅陣容；撳下面任何一位球員名，就可以入佢嘅詳情（身高、體重、身價、入球助攻）。想直接睇球隊，可以去 <a href="/teams" className="font-bold text-primary underline">球隊頁 →</a></p>
        <TeamPicker basePath="/players" teams={pickerTeams} />
        <PlayerDirectorySearch total={total} />
        {groups.map((g) => (
          <div key={g.id} data-team-group className="space-y-2">
            <div className="flex items-center gap-2">
              <TeamCrest src={g.crest} name={g.en} size={28} />
              <h2 className="font-bold"><a href={`/players?teamId=${g.id}`} className="text-primary hover:underline">{g.zh}</a> <span className="text-xs font-normal text-gray-400">{g.en}</span></h2>
              <span className="text-xs text-gray-500">{g.squad.length} 人</span>
              <a href={`/players?teamId=${g.id}`} className="text-xs font-bold text-primary">睇全隊 ›</a>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {g.squad.map((p: any) => (
                <a
                  key={p.id}
                  href={`/players?id=${p.id}`}
                  aria-label={`睇${p.zh ?? p.name}球員詳情`}
                  data-player
                  data-search={`${p.zh ?? ''} ${p.name} ${g.zh} ${g.en} ${p.position} ${p.nationality}`}
                  className="flex min-h-[52px] items-center gap-3 rounded bg-white p-3 shadow-sm active:bg-green-50"
                >
                  <PlayerAvatar name={p.name} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-primary">{p.zh ?? p.name}{p.zh && <span className="ml-1 text-xs font-normal text-gray-400">{p.name}</span>}</span>
                    <span className="text-xs text-gray-500">{positionZh(p.position)}{p.shirtNumber != null ? ` · ${p.shirtNumber} 號` : ''} · {nationalityZh(p.nationality)}</span>
                  </span>
                  <span className="shrink-0 text-lg font-bold text-primary" aria-hidden>›</span>
                </a>
              ))}
            </div>
          </div>
        ))}
        <p className="text-xs text-gray-500">名錄來自 football-data.org，每小時更新一次；撳球員查看懂球帝式詳情。或直接在網址加 ?id=球員編號。</p>
      </div>
    );
  } catch {
    return (
      <div className="space-y-4">
        <SectionTitle>球員</SectionTitle>
        <TeamPicker basePath="/players" />
        <p className="rounded bg-amber-100 p-4 text-sm">暫未能載入英超球員名錄（可能未設定 API 金鑰或額度已用完），請稍後再試；或直接在網址加 ?id=球員編號。</p>
      </div>
    );
  }
}
