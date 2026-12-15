// 球星精選數據（人手搜集，來自公開網上數據源，非即時自動更新）。
// 來源：Transfermarkt（德國轉會市場）為主，FBref / Premier League 官網 / StatMuse 交叉核對。
// 2026-12-08 擴充至 40 位球員：每隊英超球隊的關鍵球員為主。
// 統計為「聯賽數據」；2026/27 為截至 2026-12-08 的賽季至今數據。
// 規則：只收錄在來源中實際找到的數字，找不到的一律為 null（頁面顯示「—」），
// 絕不估算或憑空填寫。personId 必須經 football-data.org 陣容名單核實，
// 未能核實的球員（如沙拿、孫興慜）不會收錄於此檔，只以英文名顯示。
// 市場身價為 Transfermarkt 2026 年 6 月 3 日更新價（個別為 2026 年 10 月 7 日）；
// 未能核實日期的身價會留空日期。2026/27 數字為截至 2026-12-08 的快照，
// 不同來源抓取日期相差一兩場屬正常。
// 2026-12-10 覆核：12 月 8–10 日無聯賽（英超／西甲／德甲／意甲皆無比賽，
// 只踢歐聯及英冠；英冠相關球隊侯城／高雲地利／葉士域治亦無比賽），
// 故 2026/27 聯賽數字全部不變；耶馬／麥巴比／雲尼斯奧斯身價按
// Transfermarkt 2026 年 10 月 9 日更新修正（多家媒體一致報導）。
// 2026-12-14 覆核：12 月 12–13 日聯賽後更新 32 位球員 2026/27 數字
// （來源 PLStats / Opta Analyst / FotMob / StatsNext / 球會官網交叉核對）；
// 夏蘭特助攻更正為 0；卡華特利雲入球／助攻按 Opta 系來源 8／1
// （xG 系來源計 7／2）；基利殊分拆曼城 1 場＋愛華頓 10 場；
// 彭馬黃／紅牌、古華特黃牌來源不一，維持原值／null。
// 身價：12 月 9 日後無新 Transfermarkt 更新（梅斯亞拉 €50m 已於上次記入）。
// 12 月 13 日晚場（水晶宮–曼聯、拿玻里–AC米蘭、皇馬–奧沙辛拿）
// 覆核時未完場，般奴／麥保莫／馬迪達／禾頓／迪布尼／麥巴比／
// 比寧咸／雲尼斯奧斯維持上次數字，下次覆核補回。
// 2026-12-12 覆核：12 月 8–11 日相關球隊無聯賽賽事（英超第 15 輪
// 12 月 12 日才開踢；12 月 11 日西甲／德甲／意甲各一場皆與名單球員無關），
// 故 2026/27 聯賽數字全部不變。身價修正：梅斯亞拉按 Transfermarkt
// 2026 年 12 月 9 日德甲更新由 €100m 跌至 €50m（簡尼維持 €60m）；
// 另補回 2026 年 10 月 7 日英超身價更新中此前漏記的數字
// （賴斯／彭馬／羅渣士／祖奧·柏度／華迪斯／伊沙克／奧迪加特／加普／
// 科頓／伊斯／基奧基尼斯／沙迪／古度斯），馬迪達 €30m、迪布尼 €8m
// 為 Transfermarkt 現價（更新日期未能核實，留空）。

// 2026-12-16 覆核：補回 12 月 13 日晚場（水晶宮 2–1 曼聯、
// 拿玻里 1–1 AC米蘭、皇馬 5–0 奧沙辛拿）及 12 月 14 日侯城 2–0 熱刺；
// 12 月 15 日無相關聯賽。身價按 Transfermarkt 2026 年 12 月 15 日
// 西甲更新：耶馬 €250m、比寧咸 €200m、雲尼斯奧斯 €110m、
// 麥巴比維持 €200m（多家媒體一致報導）。簡尼／梅斯亞拉缺陣拜仁
// 12 月 13 日聯賽、耶馬缺陣巴塞同日聯賽，數字不變。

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
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '曼城', 'Man City', 65, 31, 22, 3, 2, 0),
      season('2025/26', '曼城', 'Man City', 65, 35, 27, 8, 2, 0),
      season('2026/27', '曼城', 'Man City', 65, 15, 13, 0, 0, 0),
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
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '阿仙奴', 'Arsenal', 57, 25, 6, 10, null, null),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 31, 7, 6, 2, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 7, 3, 0, 0, 0),
    ],
  },
  {
    id: 7427,
    name: 'Martin Ødegaard',
    zh: '奧迪加特',
    position: '中場',
    heightCm: 178,
    weightKg: 68,
    marketValueEurM: 80,
    marketValueAsOf: '2026-10-07',
    source: 'FBref / Football Fallout / TheStatsAPI',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '阿仙奴', 'Arsenal', 57, 30, 3, 8, 4, 0),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 24, 1, 6, 0, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 15, 5, 1, 1, 0),
    ],
  },
  {
    id: 8215,
    name: 'Declan Rice',
    zh: '賴斯',
    position: '中場',
    heightCm: null,
    weightKg: null,
    marketValueEurM: 120,
    marketValueAsOf: '2026-10-07',
    source: 'FBref / FootyStats / ScoutRox',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '阿仙奴', 'Arsenal', 57, 35, 4, 7, 6, 1),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 36, 4, 5, 3, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 14, 0, 6, 2, 0),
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
    marketValueAsOf: '2026-12-09',
    source: 'Transfermarkt / Bundesliga 官網 / StatMuse',
    asOf: '2026-12-16',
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
    marketValueEurM: 200,
    marketValueAsOf: '2026-12-15',
    source: 'Transfermarkt / FBref / FootyStats',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '皇家馬德里', 'Real Madrid', 86, 31, 9, 8, null, null),
      season('2025/26', '皇家馬德里', 'Real Madrid', 86, 28, 6, 4, 3, 0),
      season('2026/27', '皇家馬德里', 'Real Madrid', 86, 16, 5, 6, null, null),
    ],
  },
  {
    id: 3374,
    name: 'Kylian Mbappé',
    zh: '麥巴比',
    position: '前鋒',
    heightCm: 180,
    weightKg: 75,
    marketValueEurM: 200,
    marketValueAsOf: '2026-12-15',
    source: 'Transfermarkt / FBref / FootyStats',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '皇家馬德里', 'Real Madrid', 86, 34, 31, 3, 3, 1),
      season('2025/26', '皇家馬德里', 'Real Madrid', 86, 31, 25, 5, 4, 0),
      season('2026/27', '皇家馬德里', 'Real Madrid', 86, 17, 15, 3, 3, 0),
    ],
  },
  {
    id: 1556,
    name: 'Vinícius Júnior',
    zh: '雲尼斯奧斯',
    position: '左翼',
    heightCm: 176,
    weightKg: 73,
    marketValueEurM: 110,
    marketValueAsOf: '2026-12-15',
    source: 'Transfermarkt / StatMuse / TotalSportsHub',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '皇家馬德里', 'Real Madrid', 86, 30, 11, 8, 8, 1),
      season('2025/26', '皇家馬德里', 'Real Madrid', 86, 36, 16, 5, 8, 0),
      season('2026/27', '皇家馬德里', 'Real Madrid', 86, 13, 3, 3, 2, 1),
    ],
  },
  {
    id: 202283,
    name: 'Lamine Yamal',
    zh: '耶馬',
    position: '右翼',
    heightCm: 183,
    weightKg: null, // 來源說法不一（72kg / 76kg），不作定論
    marketValueEurM: 250,
    marketValueAsOf: '2026-12-15',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '巴塞隆拿', 'Barcelona', 81, 35, 9, 13, null, null),
      season('2025/26', '巴塞隆拿', 'Barcelona', 81, 28, 16, 11, 1, 0),
      season('2026/27', '巴塞隆拿', 'Barcelona', 81, 15, 12, 11, 4, 0),
    ],
  },
  {
    id: 144393,
    name: 'Jamal Musiala',
    zh: '梅斯亞拉',
    position: '進攻中場',
    heightCm: null,
    weightKg: null,
    marketValueEurM: 50,
    marketValueAsOf: '2026-12-09',
    source: 'Transfermarkt / FBref / FootyStats',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '拜仁慕尼黑', 'Bayern', 5, 25, 12, 2, 3, 0),
      season('2025/26', '拜仁慕尼黑', 'Bayern', 5, 15, 3, 4, 1, 0),
      season('2026/27', '拜仁慕尼黑', 'Bayern', 5, 4, 1, 1, 0, 0),
    ],
  },
  {
    id: 3654,
    name: 'Kevin De Bruyne',
    zh: '迪布尼',
    position: '中場',
    heightCm: 181,
    weightKg: null,
    marketValueEurM: 8,
    marketValueAsOf: null,
    source: 'StatMuse / FootyStats / TheStatsAPI',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '曼城', 'Man City', 65, 28, 4, 7, 2, 0),
      season('2025/26', '拿玻里', 'Napoli', 113, 18, 5, 2, 1, 0),
      season('2026/27', '拿玻里', 'Napoli', 113, 13, 4, 2, 0, 0),
    ],
  },
  {
    id: 144892,
    name: 'Cole Palmer',
    zh: '彭馬',
    position: '進攻中場',
    heightCm: null,
    weightKg: null,
    marketValueEurM: 110,
    marketValueAsOf: '2026-10-07',
    source: 'ScoutRox / StatMuse / Football Fallout',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '車路士', 'Chelsea', 61, 37, 15, 8, 7, 0),
      season('2025/26', '車路士', 'Chelsea', 61, 26, 10, 1, 5, 0),
      season('2026/27', '車路士', 'Chelsea', 61, 15, 4, 3, null, null),
    ],
  },

  // ---- 2026-12-08 擴充：Transfermarkt 為主來源 ----
  {
    id: 7869,
    name: 'Virgil van Dijk',
    zh: '雲迪克',
    position: '後衞',
    heightCm: 195,
    weightKg: 92,
    marketValueEurM: 15,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '利物浦', 'Liverpool', 64, 37, 3, 1, 5, 0),
      season('2025/26', '利物浦', 'Liverpool', 64, 38, 6, 0, 4, 0),
      season('2026/27', '利物浦', 'Liverpool', 64, 14, 0, 0, 3, 0),
    ],
  },
  {
    id: 6486,
    name: 'Alexander Isak',
    zh: '阿歷山大·伊沙克',
    position: '前鋒',
    heightCm: 192,
    weightKg: 77,
    marketValueEurM: 90,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '紐卡素', 'Newcastle', 67, 34, 23, 6, 1, 0),
      season('2025/26', '利物浦', 'Liverpool', 64, 14, 3, 1, 0, 0),
      season('2026/27', '利物浦', 'Liverpool', 64, 14, 7, 0, 1, 0),
    ],
  },
  {
    id: 19334,
    name: 'Florian Wirtz',
    zh: '科利安·華迪斯',
    position: '中場',
    heightCm: 177,
    weightKg: 71,
    marketValueEurM: 85,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '利華古遜', 'Leverkusen', 15, 31, 10, 12, 3, 0),
      season('2025/26', '利物浦', 'Liverpool', 64, 33, 5, 3, 1, 0),
      season('2026/27', '利物浦', 'Liverpool', 64, 15, 3, 5, 1, 0),
    ],
  },
  {
    id: 152454,
    name: 'Hugo Ekitike',
    zh: '雨果·伊傑迪基',
    position: '前鋒',
    heightCm: 189,
    weightKg: 75,
    marketValueEurM: 80,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '法蘭克福', 'Frankfurt', 19, 33, 15, 8, 1, 0),
      season('2025/26', '利物浦', 'Liverpool', 64, 28, 11, 4, 0, 0),
      season('2026/27', '利物浦', 'Liverpool', 64, 0, 0, 0, 0, 0), // 2026 年 4 月跟腱重傷，今季未上陣
    ],
  },
  {
    id: 7459,
    name: 'Cody Gakpo',
    zh: '高迪·加普',
    position: '前鋒',
    heightCm: 193,
    weightKg: 76,
    marketValueEurM: 75,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '利物浦', 'Liverpool', 64, 35, 10, 4, 5, 0),
      season('2025/26', '利物浦', 'Liverpool', 64, 36, 7, 5, 3, 0),
      season('2026/27', '利物浦', 'Liverpool', 64, 9, 1, 3, 0, 0),
    ],
  },
  {
    id: 1795,
    name: 'Alisson Becker',
    zh: '艾利臣·比加',
    position: '守門員',
    heightCm: 193,
    weightKg: 91,
    marketValueEurM: 15,
    marketValueAsOf: '2026-06',
    source: 'Transfermarkt / StatMuse',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '利物浦', 'Liverpool', 64, 28, 0, 0, 0, 0),
      season('2025/26', '利物浦', 'Liverpool', 64, 26, 0, 0, 1, 0),
      season('2026/27', '利物浦', 'Liverpool', 64, 15, 0, 0, 1, 0),
    ],
  },
  {
    id: 16347,
    name: 'Dominik Szoboszlai',
    zh: '蘇保斯拿爾',
    position: '中場',
    heightCm: 186,
    weightKg: 74,
    marketValueEurM: 100,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '利物浦', 'Liverpool', 64, 36, 6, 6, 6, 0),
      season('2025/26', '利物浦', 'Liverpool', 64, 36, 6, 7, 8, 1),
      season('2026/27', '利物浦', 'Liverpool', 64, 13, 3, 1, 1, 0),
    ],
  },
  {
    id: 8279,
    name: 'Viktor Gyökeres',
    zh: '域陀·基奧基尼斯',
    position: '前鋒',
    heightCm: 189,
    weightKg: 86, // 另有來源指 92–94kg，未定論
    marketValueEurM: 55,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '士砵亭', 'Sporting CP', 0, 33, 39, 7, 4, 0),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 36, 14, 1, 5, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 12, 0, 1, 1, 0),
    ],
  },
  {
    id: 4032,
    name: 'Eberechi Eze',
    zh: '艾比列治·伊斯',
    position: '中場',
    heightCm: 178,
    weightKg: 67,
    marketValueEurM: 60,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '水晶宮', 'Crystal Palace', 354, 34, 8, 8, 1, 0),
      season('2025/26', '水晶宮', 'Crystal Palace', 354, 1, 0, 0, 0, 0),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 32, 7, 2, 1, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 12, 2, 0, 0, 0),
    ],
  },
  {
    id: 115035,
    name: 'Martín Zubimendi',
    zh: '馬田·蘇比文迪',
    position: '中場',
    heightCm: 181,
    weightKg: 74,
    marketValueEurM: 65,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '皇家蘇斯達', 'Real Sociedad', 92, 36, 2, 1, 5, 0),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 38, 5, 1, 4, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 7, 0, 0, 0, 0),
    ],
  },
  {
    id: 80171,
    name: 'William Saliba',
    zh: '威廉·沙列巴',
    position: '後衞',
    heightCm: 192,
    weightKg: 83,
    marketValueEurM: 100,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '阿仙奴', 'Arsenal', 57, 35, 2, 0, 2, 1),
      season('2025/26', '阿仙奴', 'Arsenal', 57, 31, 1, 0, 2, 0),
      season('2026/27', '阿仙奴', 'Arsenal', 57, 2, 0, 0, 1, 0), // 單一來源，未完全核實
    ],
  },
  {
    id: 7888,
    name: 'Phil Foden',
    zh: '科頓',
    position: '中場',
    heightCm: 171,
    weightKg: 70,
    marketValueEurM: 65,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '曼城', 'Man City', 65, 28, 7, 2, 2, 0),
      season('2025/26', '曼城', 'Man City', 65, 33, 7, 5, 4, 0),
      season('2026/27', '曼城', 'Man City', 65, 11, 1, 2, 1, 1),
    ],
  },
  {
    id: 99775,
    name: 'Jeremy Doku',
    zh: '謝利美·杜古',
    position: '前鋒',
    heightCm: 173,
    weightKg: 68,
    marketValueEurM: 75,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '曼城', 'Man City', 65, 29, 5, 3, 1, 0),
      season('2025/26', '曼城', 'Man City', 65, 29, 5, 5, 0, 0),
      season('2026/27', '曼城', 'Man City', 65, 11, 1, 3, 0, 0),
    ],
  },
  {
    id: 133242,
    name: 'Rayan Cherki',
    zh: '拉恩·查基',
    position: '中場',
    heightCm: 180,
    weightKg: 71,
    marketValueEurM: 110,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '里昂', 'Lyon', 523, 30, 8, 11, 2, 0),
      season('2025/26', '曼城', 'Man City', 65, 33, 7, 4, 1, 0),
      season('2026/27', '曼城', 'Man City', 65, 12, 5, 2, 2, 0),
    ],
  },
  {
    id: 3257,
    name: 'Bruno Fernandes',
    zh: '般奴·費南迪斯',
    position: '中場',
    heightCm: 179,
    weightKg: 69,
    marketValueEurM: 35,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '曼聯', 'Man United', 66, 36, 8, 10, 5, 2),
      season('2025/26', '曼聯', 'Man United', 66, 35, 9, 21, 5, 0),
      season('2026/27', '曼聯', 'Man United', 66, 14, 5, 4, 3, 0),
    ],
  },
  {
    id: 8626,
    name: 'Bryan Mbeumo',
    zh: '白賴仁·麥保莫',
    position: '前鋒',
    heightCm: 171,
    weightKg: 68,
    marketValueEurM: 75,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '賓福特', 'Brentford', 402, 38, 20, 7, 3, 0),
      season('2025/26', '曼聯', 'Man United', 66, 33, 11, 3, 4, 0),
      season('2026/27', '曼聯', 'Man United', 66, 15, 5, 1, 3, 0),
    ],
  },
  {
    id: 30842,
    name: 'Matheus Cunha',
    zh: '馬菲斯·古尼亞',
    position: '前鋒',
    heightCm: 183,
    weightKg: 75,
    marketValueEurM: 75,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '狼隊', 'Wolves', 76, 33, 15, 6, 4, 0),
      season('2025/26', '曼聯', 'Man United', 66, 33, 10, 2, 4, 0),
      season('2026/27', '曼聯', 'Man United', 66, 14, 3, 2, 0, 0),
    ],
  },
  {
    id: 124244,
    name: 'Benjamin Šeško',
    zh: '賓卓文·錫斯高',
    position: '前鋒',
    heightCm: 195,
    weightKg: 85,
    marketValueEurM: 75,
    marketValueAsOf: null, // 身價日期未能核實
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', 'RB 萊比錫', 'Leipzig', 17, 33, 13, 5, 2, 1),
      season('2025/26', '曼聯', 'Man United', 66, 30, 11, 1, 2, 0),
      season('2026/27', '曼聯', 'Man United', 66, 4, 1, 0, 0, 0),
    ],
  },
  {
    id: 121103,
    name: 'Moisés Caicedo',
    zh: '摩西斯·卡斯度',
    position: '中場',
    heightCm: 178,
    weightKg: 73,
    marketValueEurM: 100,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '車路士', 'Chelsea', 61, 38, 1, 2, 11, 0),
      season('2025/26', '車路士', 'Chelsea', 61, 33, 3, 1, 11, 1),
      season('2026/27', '車路士', 'Chelsea', 61, 11, 1, 1, 3, 0),
    ],
  },
  {
    id: 2074,
    name: 'Pedro Neto',
    zh: '柏度·尼圖',
    position: '前鋒',
    heightCm: 174,
    weightKg: 62,
    marketValueEurM: 60,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '車路士', 'Chelsea', 61, 35, 4, 6, 8, 0),
      season('2025/26', '車路士', 'Chelsea', 61, 34, 5, 6, 4, 1),
      season('2026/27', '車路士', 'Chelsea', 61, 15, 3, 5, 4, 0),
    ],
  },
  {
    id: 103125,
    name: 'João Pedro',
    zh: '祖奧·柏度',
    position: '前鋒',
    heightCm: 186,
    weightKg: 70,
    marketValueEurM: 100,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '白禮頓', 'Brighton', 397, 27, 10, 6, 4, 1),
      season('2025/26', '車路士', 'Chelsea', 61, 35, 15, 5, 5, 0),
      season('2026/27', '車路士', 'Chelsea', 61, 6, 5, 3, 1, 0),
    ],
  },
  {
    id: 244989,
    name: 'Estevao',
    zh: '伊斯迪華奧',
    position: '前鋒',
    heightCm: 176,
    weightKg: 62,
    marketValueEurM: 80,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024', '彭美拉斯', 'Palmeiras', 0, 31, 13, 9, 4, 0),
      season('2025', '彭美拉斯', 'Palmeiras', 0, 11, 0, 3, 3, 0),
      season('2025/26', '車路士', 'Chelsea', 61, 22, 2, 2, 4, 0),
      season('2026/27', '車路士', 'Chelsea', 61, 12, 2, 0, 0, 0), // 黃/紅牌未能核實
    ],
  },
  {
    id: 77399,
    name: 'Mohammed Kudus',
    zh: '穆罕默德·古度斯',
    position: '前鋒',
    heightCm: 177,
    weightKg: 70,
    marketValueEurM: 45,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '韋斯咸', 'West Ham', 563, 32, 5, 3, 2, 1),
      season('2025/26', '熱刺', 'Tottenham', 73, 19, 2, 5, 3, 0),
      season('2026/27', '熱刺', 'Tottenham', 73, 14, 1, 3, 1, 0),
    ],
  },
  {
    id: 3992,
    name: 'James Maddison',
    zh: '占士·麥迪臣',
    position: '中場',
    heightCm: 175,
    weightKg: 73,
    marketValueEurM: 17,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '熱刺', 'Tottenham', 73, 31, 9, 7, 6, 0),
      season('2025/26', '熱刺', 'Tottenham', 73, 3, 0, 0, 0, 0), // 前十字韌帶重傷，大部分賽季缺陣
      season('2026/27', '熱刺', 'Tottenham', 73, 10, 3, 0, 2, 0),
    ],
  },
  {
    id: 7878,
    name: 'Dominic Solanke',
    zh: '多米尼克·蘇蘭基',
    position: '前鋒',
    heightCm: 187,
    weightKg: 80,
    marketValueEurM: 27,
    marketValueAsOf: null, // 身價日期未能核實
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '熱刺', 'Tottenham', 73, 27, 9, 3, 0, 0),
      season('2025/26', '熱刺', 'Tottenham', 73, 15, 3, 0, 1, 0),
      season('2026/27', '熱刺', 'Tottenham', 73, 14, 2, 1, 1, 0),
    ],
  },
  {
    id: 34646,
    name: 'John McGinn',
    zh: '約翰·麥堅',
    position: '中場',
    heightCm: 178,
    weightKg: 68,
    marketValueEurM: 13,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '阿士東維拉', 'Aston Villa', 58, 34, 1, 4, 7, 0),
      season('2025/26', '阿士東維拉', 'Aston Villa', 58, 30, 5, 4, 5, 0),
      season('2026/27', '阿士東維拉', 'Aston Villa', 58, 15, 2, 5, 3, 0),
    ],
  },
  {
    id: 82140,
    name: 'Morgan Rogers',
    zh: '摩根·羅渣士',
    position: '中場',
    heightCm: 187,
    weightKg: 80,
    marketValueEurM: 120, // 未能核實有日期的 Transfermarkt 身價（坊間估值 €100m–€120m 不一）
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '阿士東維拉', 'Aston Villa', 58, 37, 8, 10, 10, 0),
      season('2025/26', '阿士東維拉', 'Aston Villa', 58, 37, 10, 6, 7, 0),
      season('2026/27', '車路士', 'Chelsea', 61, 15, 6, 2, 3, 0), // 2026 年 7 月由維拉轉投車路士
    ],
  },
  {
    id: 641,
    name: 'Jean-Philippe Mateta',
    zh: '讓菲臘·馬迪達',
    position: '前鋒',
    heightCm: 192,
    weightKg: 84,
    marketValueEurM: 30,
    marketValueAsOf: null, // 身價日期未能核實
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '水晶宮', 'Crystal Palace', 354, 37, 14, 2, 2, 0),
      season('2025/26', '水晶宮', 'Crystal Palace', 354, 32, 12, 0, 2, 0),
      season('2026/27', '水晶宮', 'Crystal Palace', 354, 7, 5, 0, 0, 1),
    ],
  },
  {
    id: 191396,
    name: 'Adam Wharton',
    zh: '阿當·禾頓',
    position: '中場',
    heightCm: 182,
    weightKg: 70,
    marketValueEurM: 75,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '水晶宮', 'Crystal Palace', 354, 20, 0, 2, 2, 0),
      season('2025/26', '水晶宮', 'Crystal Palace', 354, 34, 1, 5, null, 1), // 黃牌 5 張或 6 張，來源不一
      season('2026/27', '水晶宮', 'Crystal Palace', 354, 14, 1, 1, 3, 0),
    ],
  },
  {
    id: 132707,
    name: 'Kaoru Mitoma',
    zh: '三笘薰',
    position: '前鋒',
    heightCm: 178,
    weightKg: 73,
    marketValueEurM: 22,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '白禮頓', 'Brighton', 397, 36, 10, 4, 1, 0),
      season('2025/26', '白禮頓', 'Brighton', 397, 25, 3, 1, 5, 0),
      season('2026/27', '白禮頓', 'Brighton', 397, 0, 0, 0, 0, 0), // 大腿傷患，今季未上陣
    ],
  },
  {
    id: 7561,
    name: 'Justin Kluivert',
    zh: '租斯甸·古華特',
    position: '中場',
    heightCm: 171,
    weightKg: 66,
    marketValueEurM: 25,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '般尼茅夫', 'Bournemouth', 394, 34, 12, null, null, 0),
      season('2025/26', '般尼茅夫', 'Bournemouth', 394, 20, 2, null, 5, 0),
      season('2026/27', '般尼茅夫', 'Bournemouth', 394, 12, 3, 3, 3, 1),
    ],
  },
  {
    id: 123286,
    name: 'Kevin Schade',
    zh: '基雲·沙迪',
    position: '前鋒',
    heightCm: 183,
    weightKg: 74,
    marketValueEurM: 50, // 未能核實有日期的 Transfermarkt 身價（坊間 €46m–€52m 不一）
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '賓福特', 'Brentford', 402, 38, 11, 2, 3, 0),
      season('2025/26', '賓福特', 'Brentford', 402, 35, 8, 3, 6, 1),
      season('2026/27', '賓福特', 'Brentford', 402, 15, 4, 0, 3, 0),
    ],
  },
  {
    id: 138036,
    name: 'Rodrigo Muniz',
    zh: '洛迪高·穆尼斯',
    position: '前鋒',
    heightCm: 185,
    weightKg: 79,
    marketValueEurM: 22,
    marketValueAsOf: null, // 身價日期未能核實
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '富咸', 'Fulham', 63, 31, 8, 1, 1, 0),
      season('2025/26', '富咸', 'Fulham', 63, 21, 1, 1, 2, 0),
      season('2026/27', '富咸', 'Fulham', 63, 13, 4, 1, 2, 0), // 黃牌未能核實
    ],
  },
  {
    id: 4091,
    name: 'Morgan Gibbs-White',
    zh: '摩根·基比斯韋特',
    position: '中場',
    heightCm: 171,
    weightKg: 66,
    marketValueEurM: 80,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '諾定咸森林', "Nott'm Forest", 351, 34, 7, 10, null, 0), // 黃牌數字來源不一
      season('2025/26', '諾定咸森林', "Nott'm Forest", 351, 37, 15, 4, 1, 0),
      season('2026/27', '諾定咸森林', "Nott'm Forest", 351, 14, 3, 4, 0, 0),
    ],
  },
  {
    id: 3895,
    name: 'Jack Grealish',
    zh: '積·基利殊',
    position: '前鋒',
    heightCm: 180,
    weightKg: 68,
    marketValueEurM: 20,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '曼城', 'Man City', 65, 20, 1, 1, 3, 0),
      season('2025/26', '愛華頓', 'Everton', 62, 20, 2, 6, 5, 1), // 由曼城外借
      season('2026/27', '曼城', 'Man City', 65, 1, 0, 0, 0, 0),
      season('2026/27', '愛華頓', 'Everton', 62, 10, 0, 0, 3, 0), // 2026 年 9 月再度外借愛華頓
    ],
  },
  {
    id: 7839,
    name: 'Dominic Calvert-Lewin',
    zh: '多米尼克·卡華特利雲',
    position: '前鋒',
    heightCm: 187,
    weightKg: 71,
    marketValueEurM: null, // 未能核實有日期的 Transfermarkt 身價（坊間 €22m–€27m 不一）
    marketValueAsOf: null,
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '愛華頓', 'Everton', 62, 26, 3, 2, 2, 0),
      season('2025/26', '列斯聯', 'Leeds', 341, 35, 14, null, 3, 0), // 助攻未能核實
      season('2026/27', '列斯聯', 'Leeds', 341, 15, 8, 1, 3, 0),
    ],
  },
  {
    id: 3477,
    name: 'Granit Xhaka',
    zh: '格蘭歷·沙卡',
    position: '中場',
    heightCm: 185,
    weightKg: 80,
    marketValueEurM: 8,
    marketValueAsOf: '2026-06-03',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '利華古遜', 'Leverkusen', 15, 33, 2, 7, 3, 0),
      season('2025/26', '新特蘭', 'Sunderland', 71, 34, 1, 6, 8, 0),
      season('2026/27', '新特蘭', 'Sunderland', 71, 10, 0, 0, 2, 0), // 黃牌未能核實
    ],
  },
  {
    id: 8076,
    name: 'Harvey Barnes',
    zh: '夏菲·班尼斯',
    position: '前鋒',
    heightCm: 174,
    weightKg: 66,
    marketValueEurM: 35,
    marketValueAsOf: '2026-10-07',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '紐卡素', 'Newcastle', 67, 33, 9, 4, 0, 0),
      season('2025/26', '紐卡素', 'Newcastle', 67, 37, 7, 1, 1, 0),
      season('2026/27', '紐卡素', 'Newcastle', 67, 15, 6, 2, 1, 0),
    ],
  },
  {
    id: 9623,
    name: 'Gustavo Hamer',
    zh: '古斯達禾·夏馬',
    position: '中場',
    heightCm: 169,
    weightKg: 61,
    marketValueEurM: null, // 未能核實有日期的 Transfermarkt 身價（坊間 €9m–€14m 不一）
    marketValueAsOf: null,
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-14',
    seasons: [
      season('2024/25', '錫菲聯', 'Sheffield United', 0, 44, 10, 8, null, 0), // 黃牌 11 張或 13 張，來源不一
      season('2025/26', '錫菲聯', 'Sheffield United', 0, 37, 5, 12, 11, 0),
      season('2026/27', '高雲地利', 'Coventry City', 1076, 11, 0, 0, 2, 0), // 2026 年 8 月回歸高雲地利
    ],
  },
  {
    id: 4359,
    name: 'Oliver McBurnie',
    zh: '奧利華·麥般尼',
    position: '前鋒',
    heightCm: 188,
    weightKg: 79,
    marketValueEurM: 7,
    marketValueAsOf: null, // 身價日期未能核實
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '拉斯帕爾馬斯', 'Las Palmas', 0, 34, 3, 6, 3, 0),
      season('2025/26', '侯城', 'Hull City', 322, 39, 18, 7, 9, 0),
      season('2026/27', '侯城', 'Hull City', 322, 14, 7, 3, 6, 0),
    ],
  },
  {
    id: 172632,
    name: 'Jaden Philogene-Bidace',
    zh: '查頓·菲洛真比達斯',
    position: '前鋒',
    heightCm: 181,
    weightKg: 66,
    marketValueEurM: 20,
    marketValueAsOf: '2026-05',
    source: 'Transfermarkt / FBref',
    asOf: '2026-12-16',
    seasons: [
      season('2024/25', '阿士東維拉', 'Aston Villa', 58, 11, 0, 0, 4, 1),
      season('2024/25', '葉士域治', 'Ipswich', 349, 10, 2, 0, 1, 0),
      season('2025/26', '葉士域治', 'Ipswich', 349, 35, 12, 2, 3, 0),
      season('2026/27', '葉士域治', 'Ipswich', 349, 8, 0, 0, 0, 0),
    ],
  },
];

export function getStarPlayer(id: number): StarPlayer | undefined {
  return STAR_PLAYERS.find((p) => p.id === id);
}
