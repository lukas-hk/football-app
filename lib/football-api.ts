// 伺服器端專用：football-data.org API 包裝
// 免費版限制：每分鐘 10 個請求。所有呼叫都經 Next.js API Route / Server Component，
// 金鑰永遠不經瀏覽器。前端只呼叫 /api/*，不直接呼叫 football-data.org。
const BASE = 'https://api.football-data.org/v4';
const KEY = process.env.FOOTBALL_DATA_API_KEY;

async function fd(path: string) {
  if (!KEY) throw new Error('未設定 FOOTBALL_DATA_API_KEY，請參考 README 設定 .env.local');
  // 快取策略（慳免費額度，每分鐘 10 次）：
  // 即時賽事 10 秒；陣容 / 球員 / 聯賽球隊名單等少變數據 3600 秒；其他 60 秒。
  // 球隊已完場賽事（賽前分析近 5 場、對賽往績）只會隨賽果改變，快取 3600 秒慳額度。
  const revalidate = path.startsWith('/teams/') && path.includes('status=FINISHED')
    ? 3600
    : path.includes('/matches') ? 10 : (path.includes('/teams') || path.startsWith('/persons/') || path.includes('/competitions/')) ? 3600 : 60;
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'X-Auth-Token': KEY },
    next: { revalidate },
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
/** 指定日期賽事（YYYY-MM-DD，香港日期）。
 * football-data.org 的 ?date= 參數按 UTC 日期篩選；香港一日（00:00–24:00 HKT）
 * 對應 UTC 前一日 16:00 至當日 16:00。直接用 UTC 日期會將凌晨開波的賽事
 * （如歐聯 01:45 HKT）撥入前一日，令「今日」顯示 0 場、「昨日」卻有
 * 今日凌晨的賽事。改為用 dateFrom/dateTo 攞橫跨兩日的賽事，再按香港
 * 日期窗口過濾（[前一日 16:00Z，當日 16:00Z)）。 */
export async function getMatchesByDate(date: string): Promise<Match[]> {
  const day = new Date(`${date}T00:00:00Z`);
  const prev = new Date(day.getTime() - 86400000).toISOString().slice(0, 10);
  const data = await fd(`/matches?dateFrom=${prev}&dateTo=${date}`);
  const start = new Date(`${prev}T16:00:00Z`).getTime();
  const end = new Date(`${date}T16:00:00Z`).getTime();
  return (data.matches ?? []).filter((m: Match) => {
    const t = new Date(m.utcDate).getTime();
    return t >= start && t < end;
  });
}
/** 單場賽事詳情 */
export async function getMatch(id: number) {
  return fd(`/matches/${id}`);
}
/** 聯賽射手榜（免費版有提供；失敗時由呼叫處用精選數據代替）。
 * API 預設只回傳 10 名，明確要求 limit=20 先顯示到完整前 20 名；
 * 回傳每項除 goals 外通常仲有 assists / playedMatches，呼叫處有先顯示、無就顯示「—」。 */
export async function getScorers(code: string) {
  const data = await fd(`/competitions/${code}/scorers?limit=20`);
  return data.scorers ?? [];
}
/** 指定聯賽即日賽事 */
export async function getMatchesByCompetition(code: string): Promise<Match[]> {
  const data = await fd(`/competitions/${code}/matches`);
  return data.matches ?? [];
}
import { HKPL_STANDINGS_API } from '@/lib/hkpl-standings';

/** 積分榜 — 伺服器每次重新計分，不靠前端快取。
 * 港超聯（HKPL）不在 football-data.org 免費版覆蓋範圍，絕對唔可以
 * 向 API 查詢（會失敗）或者退回其他聯賽嘅榜；直接用精選真實榜。 */
export async function getStandings(code: string) {
  if (code === 'HKPL') return HKPL_STANDINGS_API;
  const data = await fd(`/competitions/${code}/standings`);
  return data.standings?.[0]?.table ?? [];
}
/** 聯賽球隊名單（含每隊陣容 squad）—— 一個請求攞晒成個聯賽，
 * 唔使逐隊打 /teams/{id}，唔會爆免費版每分鐘 10 次上限。
 * 例：/competitions/PL/teams 一次過攞 20 隊英超 + 全部球員。 */
export async function getCompetitionTeams(code: string) {
  const data = await fd(`/competitions/${code}/teams`);
  return data.teams ?? [];
}
/** 球隊詳情 + 球員（陣容） */
export async function getTeam(id: number) { return fd(`/teams/${id}`); }
/** 球隊近 5 場已完賽事（賽前分析用）。
 * football-data.org 回傳按日期升序，limit 會截走較近期賽事，
 * 所以用 60 日窗口 + limit 20 取回再截最後 5 場、最新先排。
 * 免費版未提供 / 球隊 60 日內無賽事時回傳空陣列，
 * 呼叫處顯示「未有數據」，絕不憑空填寫。 */
export async function getTeamRecentMatches(id: number) {
  const to = new Date().toISOString().slice(0, 10);
  const from = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
  const data = await fd(`/teams/${id}/matches?status=FINISHED&dateFrom=${from}&dateTo=${to}&limit=20`);
  const matches = (data.matches ?? []).filter((m: any) => m?.score?.fullTime?.home != null && m?.score?.fullTime?.away != null);
  return matches.slice(-5).reverse();
}
/** 球員詳情 */
export async function getPerson(id: number) { return fd(`/persons/${id}`); }
/** 兩隊對賽往績（賽前分析用）：取主隊近 1 年已完場賽事再篩出對賽，取最近 5 場、最新先排。
 * 用 1 年窗口 + limit 100（球隊一年約踢 50–60 場，100 足夠覆蓋全年，唔會截走近期賽事；
 * 2 年窗口會超過 100 場，按日期升序回傳會截走最近的對賽）。1 年內無對賽回傳空陣列，
 * 呼叫處顯示「未有對賽紀錄」，絕不憑空填寫。 */
export async function getHeadToHead(homeId: number, awayId: number) {
  if (!homeId || !awayId) return [];
  const to = new Date().toISOString().slice(0, 10);
  const from = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  const data = await fd(`/teams/${homeId}/matches?status=FINISHED&dateFrom=${from}&dateTo=${to}&limit=100`);
  const h2h = (data.matches ?? []).filter((m: any) =>
    (m.homeTeam?.id === homeId && m.awayTeam?.id === awayId) ||
    (m.homeTeam?.id === awayId && m.awayTeam?.id === homeId));
  return h2h.slice(-5).reverse();
}
/** 球員近期比賽（免費版未必提供，呼叫失敗時由呼叫處顯示「未有數據」） */
export async function getPersonMatches(id: number) {
  const data = await fd(`/persons/${id}/matches`);
  return data.matches ?? [];
}
