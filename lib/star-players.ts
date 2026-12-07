// 球星精選數據（人手搜集，來自公開網上數據源，非即時自動更新）。
// 來源：Transfermarkt / FBref / Premier League 官網 / StatMuse / 各球會。
// 統計為「聯賽數據」；2026/27 為截至 2026-12-08 的賽季至今數據。
// 規則：只收錄在來源中實際找到的數字，找不到的一律為 null（頁面顯示「—」），
// 絕不估算或憑空填寫。personId 必須經 football-data.org 陣容名單核實，
// 未能核實的球員（如沙拿、孫興慜）不會收錄於此檔，只以英文名顯示。

export type SeasonStat = {
  season: string; // 例：2024/25
  team: string; // 球隊中文名
  teamEn: string; // 球隊英文短名
  teamId: number; // 用於隊徽
  apps: number | null;
  goals: number | null;
  assists: number | null;
  yellow: number | null;
  red: number | null;
};

export type StarPlayer = {
  id: number; // football-data.org person id（已核實）
  name: string; // 英文原名
  zh: string; // 香港馬會式粵語譯音
  position: string;
  heightCm: number | null;
  weightKg: number | null;
  marketValueEurM: number | null; // 身價（百萬歐元）
  marketValueAsOf: string | null;
  seasons: SeasonStat[];
  source: string;
  asOf: string; // 數據截至日期
};

function season(
  s: string,
  team: string,
  teamEn: string,
  teamId: number,
  apps: number | null,
  goals: number | null,
  assists: number | null,
  yellow: number | null,
  red: number | null,
): SeasonStat {
  return { season: s, team, teamEn, teamId, apps, goals, assists, yellow, red };
}

export const STAR_PLAYERS: StarPlayer[] = [
  {
    id: 38101,
    name: 'Erling Haaland',
    zh: '夏蘭特',
    position: '前鋒',
    heightCm: 195,
    weightKg: 88,
    marketValueEurM: 220,
    marketValueAsOf: '2026-07-22',
    source: 'Transfermarkt / StatMuse / TotalSportsHub',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '曼城', 'Man City', 65, 31, 22, 3, 2, 0),
      season('2025/26', '曼城', 'Man City', 65, 35, 27, 8, 2, 0),
      season('2026/27', '曼城', 'Man City', 65, 14, 12, 1, null, null),
    ],
  },
  {
    id: 99813,
    name: 'Bukayo Saka',
    zh: '薩卡',
    position: '右翼',
    heightCm: 178,
    weightKg: null, // 來源說法不一（65kg / 73kg），不作定論
    marketValueEurM: 110,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / Premier League 官網 / StatMuse',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '阿仙奴', 'Arsenal', 57, 25, 6, 10, null, null),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 31, 7, 6, 2, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 7, 3, 0, null, null),
    ],
  },
  {
    id: 7427,
    name: 'Martin Ødegaard',
    zh: '奧迪加特',
    position: '中場',
    heightCm: 178,
    weightKg: 68,
    marketValueEurM: null,
    marketValueAsOf: null,
    source: 'FBref / Football Fallout / TheStatsAPI',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '阿仙奴', 'Arsenal', 57, 30, 3, 8, 4, 0),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 24, 1, 6, 0, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 14, 3, 1, 1, 0),
    ],
  },
  {
    id: 8215,
    name: 'Declan Rice',
    zh: '賴斯',
    position: '中場',
    heightCm: null,
    weightKg: null,
    marketValueEurM: 100,
    marketValueAsOf: '2025/26 賽季',
    source: 'FBref / FootyStats / ScoutRox',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '阿仙奴', 'Arsenal', 57, 35, 4, 7, 6, 1),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 36, 4, 5, 3, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 13, 0, 6, 2, 0),
    ],
  },
  {
    id: 8004,
    name: 'Harry Kane',
    zh: '簡尼',
    position: '前鋒',
    heightCm: 188,
    weightKg: 86,
    marketValueEurM: 60,
    marketValueAsOf: '2026-05-27',
    source: 'Transfermarkt / Bundesliga 官網 / StatMuse',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '拜仁慕尼黑', 'Bayern', 5, 31, 26, 8, null, null),
      season('2025/26', '拜仁慕尼黑', 'Bayern', 5, 31, 36, 5, 1, 0),
      season('2026/27', '拜仁慕尼黑', 'Bayern', 5, 10, 4, 8, 0, 0),
    ],
  },
  {
    id: 125010,
    name: 'Jude Bellingham',
    zh: '比寧咸',
    position: '中場',
    heightCm: null,
    weightKg: null,
    marketValueEurM: 160,
    marketValueAsOf: '2026-08-23',
    source: 'Transfermarkt / FBref / FootyStats',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '皇家馬德里', 'Real Madrid', 86, 31, 9, 8, null, null),
      season('2025/26', '皇家馬德里', 'Real Madrid', 86, 28, 6, 4, 3, 0),
      season('2026/27', '皇家馬德里', 'Real Madrid', 86, 15, 5, 4, null, null),
    ],
  },
  {
    id: 3374,
    name: 'Kylian Mbappé',
    zh: '麥巴比',
    position: '前鋒',
    heightCm: 180,
    weightKg: 75,
    marketValueEurM: 180,
    marketValueAsOf: '2026 年',
    source: 'Transfermarkt / FBref / FootyStats',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '皇家馬德里', 'Real Madrid', 86, 34, 31, 3, 3, 1),
      season('2025/26', '皇家馬德里', 'Real Madrid', 86, 31, 25, 5, 4, 0),
      season('2026/27', '皇家馬德里', 'Real Madrid', 86, 16, 14, 3, null, null),
    ],
  },
  {
    id: 1556,
    name: 'Vinícius Júnior',
    zh: '雲尼斯奧斯',
    position: '左翼',
    heightCm: 176,
    weightKg: 73,
    marketValueEurM: 140,
    marketValueAsOf: '2026-06-05',
    source: 'Transfermarkt / StatMuse / TotalSportsHub',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '皇家馬德里', 'Real Madrid', 86, 30, 11, 8, 8, 1),
      season('2025/26', '皇家馬德里', 'Real Madrid', 86, 36, 16, 5, 8, 0),
      season('2026/27', '皇家馬德里', 'Real Madrid', 86, 11, 2, 3, null, null),
    ],
  },
  {
    id: 202283,
    name: 'Lamine Yamal',
    zh: '耶馬',
    position: '右翼',
    heightCm: 183,
    weightKg: null, // 來源說法不一（72kg / 76kg），不作定論
    marketValueEurM: 200,
    marketValueAsOf: '2026-06',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '巴塞隆拿', 'Barcelona', 81, 35, 9, 13, null, null),
      season('2025/26', '巴塞隆拿', 'Barcelona', 81, 28, 16, 11, 1, 0),
      season('2026/27', '巴塞隆拿', 'Barcelona', 81, 15, 12, 11, null, null),
    ],
  },
  {
    id: 144393,
    name: 'Jamal Musiala',
    zh: '梅斯亞拉',
    position: '進攻中場',
    heightCm: null,
    weightKg: null,
    marketValueEurM: 100,
    marketValueAsOf: '2026-08-23',
    source: 'Transfermarkt / FBref / FootyStats',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '拜仁慕尼黑', 'Bayern', 5, 25, 12, 2, 3, 0),
      season('2025/26', '拜仁慕尼黑', 'Bayern', 5, 15, 3, 4, 1, 0),
      season('2026/27', '拜仁慕尼黑', 'Bayern', 5, 4, 1, 1, null, null),
    ],
  },
  {
    id: 3654,
    name: 'Kevin De Bruyne',
    zh: '迪布尼',
    position: '中場',
    heightCm: 181,
    weightKg: null,
    marketValueEurM: null,
    marketValueAsOf: null,
    source: 'StatMuse / FootyStats / TheStatsAPI',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '曼城', 'Man City', 65, 28, 4, 7, 2, 0),
      season('2025/26', '拿玻里', 'Napoli', 113, 18, 5, 2, 1, 0),
      season('2026/27', '拿玻里', 'Napoli', 113, 12, 4, 1, null, null),
    ],
  },
  {
    id: 144892,
    name: 'Cole Palmer',
    zh: '彭馬',
    position: '進攻中場',
    heightCm: null,
    weightKg: null,
    marketValueEurM: 99,
    marketValueAsOf: '2025/26 賽季',
    source: 'ScoutRox / StatMuse / Football Fallout',
    asOf: '2026-12-08',
    seasons: [
      season('2024/25', '車路士', 'Chelsea', 61, 37, 15, 8, 7, 0),
      season('2025/26', '車路士', 'Chelsea', 61, 26, 10, 1, 5, 0),
      season('2026/27', '車路士', 'Chelsea', 61, 13, 3, 3, null, null),
    ],
  },
];

export function getStarPlayer(id: number): StarPlayer | undefined {
  return STAR_PLAYERS.find((p) => p.id === id);
}
