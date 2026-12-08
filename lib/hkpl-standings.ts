// 港超聯 2026-27 真實積分榜（精選 / 人手更新數據）。
// football-data.org 免費版不覆蓋港超聯，所以港超榜絕對唔可以退回英超榜
// 或者任何其他聯賽嘅數據；以下係唯一港超積分榜來源。
// 數據：截至 2026年11月29日，資料來源：香港足球總會
// （經 Wikipedia「2026-27 Hong Kong Premier League」核對，2026-12-07 擷取）。
// 排名順序照來源榜原樣，唔好只按積分重排——例如標準流浪（7 分）
// 喺來源榜排喺東方（7 分）之前。
// 更新方法：人手改呢個檔案嘅數字，再部署；切勿憑空填寫。

export const HKPL_AS_OF = '2026年11月29日';
export const HKPL_SOURCE = '香港足球總會';
export const HKPL_NOTE =
  '真實積分榜，截至 2026年11月29日，資料來源：香港足球總會。港超聯不在 football-data.org 免費版覆蓋範圍，此榜為精選人手更新數據，非即時自動更新。';

export type HkplRow = {
  position: number;
  teamZh: string;
  teamEn: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
};

export const HKPL_STANDINGS: HkplRow[] = [
  { position: 1, teamZh: '高力北區', teamEn: 'Golik North District', played: 9, won: 7, drawn: 1, lost: 1, gf: 21, ga: 6, gd: 15, points: 22 },
  { position: 2, teamZh: '理文', teamEn: 'Lee Man', played: 8, won: 7, drawn: 0, lost: 1, gf: 18, ga: 7, gd: 11, points: 21 },
  { position: 3, teamZh: '傑志', teamEn: 'Kitchee', played: 7, won: 6, drawn: 1, lost: 0, gf: 21, ga: 6, gd: 15, points: 19 },
  { position: 4, teamZh: '大埔', teamEn: 'Tai Po', played: 8, won: 4, drawn: 1, lost: 3, gf: 17, ga: 13, gd: 4, points: 13 },
  { position: 5, teamZh: '冠忠南區', teamEn: 'KC Southern', played: 8, won: 3, drawn: 1, lost: 4, gf: 13, ga: 14, gd: -1, points: 10 },
  { position: 6, teamZh: '東區', teamEn: 'Eastern District', played: 8, won: 3, drawn: 1, lost: 4, gf: 13, ga: 16, gd: -3, points: 10 },
  { position: 7, teamZh: '港會', teamEn: 'Hong Kong FC', played: 7, won: 2, drawn: 2, lost: 3, gf: 9, ga: 15, gd: -6, points: 8 },
  { position: 8, teamZh: '標準流浪', teamEn: 'BC Rangers', played: 11, won: 1, drawn: 4, lost: 6, gf: 11, ga: 22, gd: -11, points: 7 },
  { position: 9, teamZh: '東方', teamEn: 'Eastern', played: 8, won: 2, drawn: 1, lost: 5, gf: 13, ga: 15, gd: -2, points: 7 },
  { position: 10, teamZh: '和富九龍城', teamEn: 'Wofoo Kowloon City', played: 8, won: 1, drawn: 2, lost: 5, gf: 8, ga: 19, gd: -11, points: 5 },
  { position: 11, teamZh: '至尊沙田', teamEn: 'Supreme Shatin', played: 8, won: 1, drawn: 2, lost: 5, gf: 9, ga: 20, gd: -11, points: 5 },
];

/** football-data.org 積分榜格式，供 /api/standings 及 StandingsLive 輪詢使用。 */
export const HKPL_STANDINGS_API = HKPL_STANDINGS.map((r) => ({
  position: r.position,
  team: { id: null, name: r.teamEn, shortName: r.teamZh, tla: null, crest: null },
  playedGames: r.played,
  won: r.won,
  draw: r.drawn,
  lost: r.lost,
  points: r.points,
  goalsFor: r.gf,
  goalsAgainst: r.ga,
  goalDifference: r.gd,
}));

/** StandingsTable 格式，供 /leagues 及 /data 伺服器直出使用。 */
export const HKPL_STANDINGS_ROWS = HKPL_STANDINGS.map((r) => ({
  team: r.teamZh,
  teamId: null,
  shortName: r.teamZh,
  crest: null,
  played: r.played,
  won: r.won,
  drawn: r.drawn,
  lost: r.lost,
  gf: r.gf,
  ga: r.ga,
  gd: r.gd,
  points: r.points,
}));
