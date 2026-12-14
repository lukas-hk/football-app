import Link from 'next/link';
import { getStandings, getScorers } from '@/lib/football-api';
import { CURATED_SCORERS } from '@/lib/scorers';
import { zhName } from '@/lib/player-names';
import StandingsLive from '@/components/StandingsLive';
import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';
import SectionTitle from '@/components/SectionTitle';

// 數據中心（懂球帝式）：積分榜 / 射手榜 / 助攻榜。
// 積分榜與射手榜優先用 football-data.org 即時數據；
// 助攻榜免費數據源未提供，用精選數據（標明來源與日期）；
// API 攞唔到時，射手榜亦退回精選數據，絕不憑空填寫。
const TABS = ['積分榜', '射手榜', '助攻榜'] as const;
const LEAGUE_CODES = [
  { code: 'HKPL', name: '港超聯' },
  { code: 'PL', name: '英超' },
  { code: 'PD', name: '西甲' },
  { code: 'SA', name: '意甲' },
  { code: 'BL1', name: '德甲' },
  { code: 'FL1', name: '法甲' },
  { code: 'CL', name: '歐聯' },
] as const;

export default async function DataPage({ searchParams }: { searchParams: { tab?: string; code?: string } }) {
  const tab = TABS.includes(searchParams.tab as any) ? (searchParams.tab as (typeof TABS)[number]) : '積分榜';
  const code = LEAGUE_CODES.some((l) => l.code === searchParams.code) ? searchParams.code! : 'PL';
  const leagueName = LEAGUE_CODES.find((l) => l.code === code)?.name ?? '英超';
  const href = (t: string, c: string) => `/data?tab=${t}&code=${c}`;

  let body: React.ReactNode = null;

  if (tab === '積分榜') {
    let rows: any[] = [];
    let note = '';
    try {
      const table = await getStandings(code);
      rows = table.map((t: any) => ({ team: t.team.shortName ?? t.team.name, teamId: t.team.id ?? null, shortName: t.team.shortName ?? null, crest: t.team.crest ?? null, played: t.playedGames, won: t.won, drawn: t.draw, lost: t.lost, gf: t.goalsFor, ga: t.goalsAgainst, gd: t.goalDifference, points: t.points }));
    } catch {
      note = '⚠️ 示範資料：未能取得即時積分榜（可能未設定 API 金鑰，或此聯賽不在免費版覆蓋範圍）。';
      rows = [];
    }
    body = rows.length ? <StandingsLive code={code} initialRows={rows} note={note} /> : <p className="rounded bg-amber-100 p-4 text-sm">{note || '暫未有積分榜數據。'}</p>;
  } else if (tab === '射手榜') {
    const curated = CURATED_SCORERS[code];
    let scorers: any[] = [];
    let usedCurated = false;
    try {
      scorers = await getScorers(code);
    } catch { /* 退回精選數據 */ }
    if (scorers.length === 0 && curated) { usedCurated = true; }
    if (scorers.length > 0) {
      body = (
        <div className="rounded bg-white p-4 shadow-sm">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-gray-500"><th className="py-2">#</th><th>球員</th><th>球隊</th><th>入球</th><th>助攻</th><th>出場</th></tr></thead>
            <tbody>
              {scorers.slice(0, 20).map((s: any, i: number) => (
                <tr key={s.player.id} className="border-b">
                  <td className="py-2">{i + 1}</td>
                  <td><a href={`/players?id=${s.player.id}`} className="font-medium">{zhName(s.player.name) ?? s.player.name}{zhName(s.player.name) && <span className="ml-1 text-xs font-normal text-gray-400">{s.player.name}</span>}</a></td>
                  <td><span className="flex items-center gap-2"><TeamCrest src={s.team?.crest} name={s.team?.name ?? ''} size={22} /><TeamName id={s.team?.id} name={s.team?.name} shortName={s.team?.shortName} /></span></td>
                  <td className="tnum font-bold">{s.goals ?? '—'}</td>
                  <td className="tnum">{s.assists ?? '—'}</td>
                  <td className="tnum">{s.playedMatches ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-gray-500">即時射手榜，資料來源 football-data.org。</p>
        </div>
      );
    } else if (usedCurated) {
      body = (
        <div className="rounded bg-white p-4 shadow-sm">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-gray-500"><th className="py-2">#</th><th>球員</th><th>球隊</th><th>入球</th><th>助攻</th><th>出場</th></tr></thead>
            <tbody>
              {curated.goals.map((s) => (
                <tr key={s.name} className="border-b">
                  <td className="py-2">{s.rank}</td>
                  <td className="font-medium">{s.zh ?? s.name}{s.zh && <span className="ml-1 text-xs font-normal text-gray-400">{s.name}</span>}</td>
                  <td><span className="flex items-center gap-2"><TeamCrest src={s.teamId ? `https://crests.football-data.org/${s.teamId}.png` : null} name={s.teamEn} size={22} /><TeamName id={s.teamId} name={s.teamEn} shortName={s.teamEn} /></span></td>
                  <td className="font-bold">{s.goals ?? '—'}</td>
                  <td>{s.assists ?? '—'}</td>
                  <td>{s.apps ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-gray-500">精選數據（API 暫未能提供時顯示），來源：{curated.source}，截至 {curated.asOf}，僅供參考（非即時自動更新）。</p>
        </div>
      );
    } else {
      body = <p className="rounded bg-amber-100 p-4 text-sm">暫未有{leagueName}射手榜數據（免費數據源未提供）。</p>;
    }
  } else {
    const curated = CURATED_SCORERS[code];
    // 無精選助攻榜的聯賽（意甲 / 德甲 / 法甲 / 歐聯）：用即時射手榜回傳的
    // assists 欄位按助攻排序。範圍只限射手榜前 20 名球員，唔係完整助攻榜，
    // 介面會清楚標明，唔冒充全聯賽排名。港超不在免費 API 覆蓋範圍，唔查詢。
    let liveAssists: any[] = [];
    if (!curated && code !== 'HKPL') {
      try {
        const scorers = await getScorers(code);
        liveAssists = scorers
          .filter((s: any) => s.assists != null)
          .sort((a: any, b: any) => (b.assists - a.assists) || ((b.goals ?? 0) - (a.goals ?? 0)));
      } catch { /* 顯示未有數據提示 */ }
    }
    if (liveAssists.length > 0) {
      body = (
        <div className="rounded bg-white p-4 shadow-sm">
          <p className="mb-3 text-xs text-amber-700">⚠️ 免費數據源未提供完整助攻榜；以下只列即時射手榜前 20 名球員的助攻數並按助攻排序，並非全聯賽助攻排名。</p>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-gray-500"><th className="py-2">#</th><th>球員</th><th>球隊</th><th>助攻</th><th>入球</th><th>出場</th></tr></thead>
            <tbody>
              {liveAssists.map((s: any, i: number) => (
                <tr key={s.player.id} className="border-b">
                  <td className="py-2">{i + 1}</td>
                  <td><a href={`/players?id=${s.player.id}`} className="font-medium">{zhName(s.player.name) ?? s.player.name}{zhName(s.player.name) && <span className="ml-1 text-xs font-normal text-gray-400">{s.player.name}</span>}</a></td>
                  <td><span className="flex items-center gap-2"><TeamCrest src={s.team?.crest} name={s.team?.name ?? ''} size={22} /><TeamName id={s.team?.id} name={s.team?.name} shortName={s.team?.shortName} /></span></td>
                  <td className="tnum font-bold">{s.assists ?? '—'}</td>
                  <td className="tnum">{s.goals ?? '—'}</td>
                  <td className="tnum">{s.playedMatches ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-gray-500">即時數據，資料來源 football-data.org（射手榜前 20 名球員範圍內）。</p>
        </div>
      );
    } else if (curated) {
      body = (
        <div className="rounded bg-white p-4 shadow-sm">
          <p className="mb-3 text-xs text-amber-700">⚠️ 免費數據源未提供助攻統計，以下為精選數據，僅供參考（非即時自動更新）。</p>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-gray-500"><th className="py-2">#</th><th>球員</th><th>球隊</th><th>助攻</th><th>入球</th><th>出場</th></tr></thead>
            <tbody>
              {curated.assists.map((s) => (
                <tr key={s.name} className="border-b">
                  <td className="py-2">{s.rank}</td>
                  <td className="font-medium">{s.zh ?? s.name}{s.zh && <span className="ml-1 text-xs font-normal text-gray-400">{s.name}</span>}</td>
                  <td><span className="flex items-center gap-2"><TeamCrest src={s.teamId ? `https://crests.football-data.org/${s.teamId}.png` : null} name={s.teamEn} size={22} /><TeamName id={s.teamId} name={s.teamEn} shortName={s.teamEn} /></span></td>
                  <td className="font-bold">{s.assists ?? '—'}</td>
                  <td>{s.goals ?? '—'}</td>
                  <td>{s.apps ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-gray-500">來源：{curated.source}，截至 {curated.asOf}。</p>
        </div>
      );
    } else {
      body = <p className="rounded bg-amber-100 p-4 text-sm">暫未有{leagueName}助攻榜數據（免費數據源未提供助攻統計）。</p>;
    }
  }

  return (
    <div className="space-y-4">
      <SectionTitle>數據中心</SectionTitle>
      <div className="flex gap-1 rounded bg-white p-1 shadow-sm">
        {TABS.map((t) => (
          <Link key={t} href={href(t, code)} className={`flex-1 rounded px-2 py-2 text-center text-sm font-bold ${t === tab ? 'bg-primary text-white' : 'text-gray-600'}`}>{t}</Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {LEAGUE_CODES.map((l) => (
          <Link key={l.code} href={href(tab, l.code)} className={`rounded px-3 py-1 text-sm ${l.code === code ? 'bg-primary text-white' : 'bg-white'}`}>{l.name}</Link>
        ))}
      </div>
      {body}
    </div>
  );
}
