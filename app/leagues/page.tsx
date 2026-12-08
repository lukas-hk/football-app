import { LEAGUES } from '@/lib/leagues';
import { getStandings } from '@/lib/football-api';
import { HKPL_NOTE, HKPL_STANDINGS_ROWS } from '@/lib/hkpl-standings';
import StandingsTable from '@/components/StandingsTable';
import StandingsLive from '@/components/StandingsLive';
import SectionTitle from '@/components/SectionTitle';

// 聯賽頁：?code=PL 等。港超聯（HKPL）不在 football-data.org 免費版，
// 顯示 lib/hkpl-standings.ts 嘅精選真實榜（截至 2026年11月29日，
// 資料來源：香港足球總會），唔係示範資料。
// 其他聯賽用 StandingsLive：首屏顯示伺服器榜，之後每 15 秒輪詢更新，積分變動行會閃一下。
// API 攞唔到時，其他聯賽唔再退回任何示範榜（舊版會誤顯示英超球隊），只顯示提示。
export default async function LeaguesPage({ searchParams }: { searchParams: { code?: string } }) {
  const code = searchParams.code ?? 'PL';
  const league = LEAGUES.find(l => l.code === code) ?? LEAGUES[0];
  let rows: any[] = []; let note = '';
  if (code === 'HKPL') {
    rows = HKPL_STANDINGS_ROWS;
    note = HKPL_NOTE;
  } else {
    try {
      const table = await getStandings(code);
      rows = table.map((t: any) => ({ team: t.team.shortName ?? t.team.name, teamId: t.team.id ?? null, shortName: t.team.shortName ?? null, crest: t.team.crest ?? null, played: t.playedGames, won: t.won, drawn: t.draw, lost: t.lost, gf: t.goalsFor, ga: t.goalsAgainst, gd: t.goalDifference, points: t.points }));
    } catch {
      rows = [];
      note = '⚠️ 未能取得即時積分榜（可能未設定 API 金鑰，或此聯賽不在免費版覆蓋範圍）。';
    }
  }
  return (
    <div className="space-y-4">
      <SectionTitle>{league.name} 積分榜</SectionTitle>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {LEAGUES.map(l => <a key={l.code} href={`/leagues?code=${l.code}`} className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${l.code === code ? 'bg-primary text-white' : 'bg-white shadow-sm'}`}>{l.name}</a>)}
      </div>
      {(league as any).local ? (
        <StandingsTable rows={rows} note={note} />
      ) : (
        <StandingsLive code={code} initialRows={rows} note={note} />
      )}
      <p className="text-xs text-muted">積分榜會隨賽果即時重計：賽事完結後，重新載入 / 輪詢即顯示新排名。撳球隊旁邊的 ☆ 可關注球隊。</p>
    </div>
  );
}
