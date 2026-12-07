// 由賽果即時重計積分榜：勝 3 分、和 1 分、負 0 分
// 當賽果改變（例如 10 秒前完場），呼叫端重新傳入最新賽果，此函式即時重計，
// 前端輪詢後即顯示新排名 — 不依賴舊的快取榜。
export type Result = { home: string; away: string; homeGoals: number; awayGoals: number };
export type Row = { team: string; played: number; won: number; drawn: number; lost: number; gf: number; ga: number; gd: number; points: number };

export function recalcStandings(results: Result[]): Row[] {
  const map = new Map<string, Row>();
  const row = (t: string): Row => {
    if (!map.has(t)) map.set(t, { team: t, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 });
    return map.get(t)!;
  };
  for (const r of results) {
    const h = row(r.home), a = row(r.away);
    h.played++; a.played++; h.gf += r.homeGoals; h.ga += r.awayGoals; a.gf += r.awayGoals; a.ga += r.homeGoals;
    if (r.homeGoals > r.awayGoals) { h.won++; a.lost++; h.points += 3; }
    else if (r.homeGoals < r.awayGoals) { a.won++; h.lost++; a.points += 3; }
    else { h.drawn++; a.drawn++; h.points++; a.points++; }
  }
  const rows = [...map.values()];
  for (const r of rows) r.gd = r.gf - r.ga;
  return rows.sort((x, y) => y.points - x.points || y.gd - x.gd || y.gf - x.gf);
}
