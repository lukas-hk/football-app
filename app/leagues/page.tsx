import { LEAGUES } from '@/lib/leagues';
import { getStandings } from '@/lib/football-api';
import StandingsTable from '@/components/StandingsTable';
import { SAMPLE_HKPL_STANDINGS, SAMPLE_STANDINGS } from '@/lib/sample-data';

// 聯賽頁：?code=PL 等。港超聯（HKPL）不在 football-data.org 免費版，
// 會顯示提示並以真實港超球隊名的示範榜作佔位，部署後可接港超官方 / 其他本地數據源替換。
export default async function LeaguesPage({ searchParams }: { searchParams: { code?: string } }) {
  const code = searchParams.code ?? 'PL';
  const league = LEAGUES.find(l => l.code === code) ?? LEAGUES[0];
  let rows: any[] = []; let note = '';
  try {
    if ((league as any).local) throw new Error('本地聯賽需另接數據源');
    const table = await getStandings(code);
    rows = table.map((t: any) => ({ team: t.team.shortName ?? t.team.name, teamId: t.team.id ?? null, shortName: t.team.shortName ?? null, crest: t.team.crest ?? null, played: t.playedGames, won: t.won, drawn: t.draw, lost: t.lost, gf: t.goalsFor, ga: t.goalsAgainst, gd: t.goalDifference, points: t.points }));
  } catch {
    if (code === 'HKPL') {
      rows = SAMPLE_HKPL_STANDINGS;
      note = '⚠️ 示範資料：港超聯暫未接通即時數據源，以下為示範榜（球隊名為真實港超球隊，分數為示範）。';
    } else {
      rows = SAMPLE_STANDINGS;
      note = '⚠️ 示範資料：未能取得即時積分榜（可能未設定 API 金鑰，或此聯賽不在免費版覆蓋範圍）。';
    }
  }
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">{league.name} 積分榜</h1>
      <div className="flex flex-wrap gap-2">{LEAGUES.map(l => <a key={l.code} href={`/leagues?code=${l.code}`} className={`rounded px-3 py-1 text-sm ${l.code === code ? 'bg-primary text-white' : 'bg-white'}`}>{l.name}</a>)}</div>
      <StandingsTable rows={rows} note={note} />
      <p className="text-xs text-gray-500">積分榜會隨賽果即時重計：賽事完結後，重新載入 / 輪詢即顯示新排名。</p>
    </div>
  );
}
