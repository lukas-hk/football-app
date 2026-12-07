// 伺服器端專用：football-data.org API 包裝
// 免費版限制：每分鐘 10 個請求。所有呼叫都經 Next.js API Route / Server Component，
// 金鑰永遠不經瀏覽器。前端只呼叫 /api/*，不直接呼叫 football-data.org。
const BASE = 'https://api.football-data.org/v4';
const KEY = process.env.FOOTBALL_DATA_API_KEY;

async function fd(path: string) {
  if (!KEY) throw new Error('未設定 FOOTBALL_DATA_API_KEY，請參考 README 設定 .env.local');
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'X-Auth-Token': KEY },
    // 即時賽事用短快取；排行榜用較長快取，減省免費額度
    next: { revalidate: path.includes('/matches') ? 10 : 60 },
  });
  if (!res.ok) throw new Error(`football-data.org ${res.status}: ${await res.text()}`);
  return res.json();
}

export type Match = {
  id: number; utcDate: string; status: string; minute?: string | null;
  competition: { code: string; name: string };
  homeTeam: { id: number; name: string; shortName?: string; crest?: string };
  awayTeam: { id: number; name: string; shortName?: string; crest?: string };
  score: { fullTime: { home: number | null; away: number | null } };
};

/** 今日 / 進行中賽事 */
export async function getLiveMatches(): Promise<Match[]> {
  const data = await fd('/matches?status=LIVE,IN_PLAY,PAUSED');
  return data.matches ?? [];
}
/** 指定聯賽即日賽事 */
export async function getMatchesByCompetition(code: string): Promise<Match[]> {
  const data = await fd(`/competitions/${code}/matches`);
  return data.matches ?? [];
}
/** 積分榜 — 伺服器每次重新計分，不靠前端快取 */
export async function getStandings(code: string) {
  const data = await fd(`/competitions/${code}/standings`);
  return data.standings?.[0]?.table ?? [];
}
/** 球隊詳情 + 球員（陣容） */
export async function getTeam(id: number) { return fd(`/teams/${id}`); }
/** 球員詳情 */
export async function getPerson(id: number) { return fd(`/persons/${id}`); }
