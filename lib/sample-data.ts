// ⚠️ 以下全部是「示範資料」，只在未設定 API 金鑰 / API 額度用完時顯示，
// 介面會明確標示「示範資料」。切勿當作真實賽果。
export const SAMPLE_NEWS = [
  { id: 'n1', title: '港超聯：傑志主場迎戰理文，爭奪榜首位置', source: '示範新聞', time: '2 小時前', tag: '港超聯' },
  { id: 'n2', title: '英超：阿仙奴作客曼城，天王山之戰一觸即發', source: '示範新聞', time: '4 小時前', tag: '英超' },
  { id: 'n3', title: '歐聯：皇家馬德里晉級十六強，賓斯馬梅開二度', source: '示範新聞', time: '6 小時前', tag: '歐聯' },
];
export const SAMPLE_STANDINGS = [
  { team: '阿仙奴', played: 10, won: 8, drawn: 1, lost: 1, gf: 24, ga: 8, gd: 16, points: 25 },
  { team: '曼城', played: 10, won: 7, drawn: 2, lost: 1, gf: 26, ga: 10, gd: 16, points: 23 },
  { team: '利物浦', played: 10, won: 7, drawn: 1, lost: 2, gf: 22, ga: 11, gd: 11, points: 22 },
];

// 港超聯示範榜：只用真實港超球隊名（傑志、理文、東方等），
// 切勿再用英超球隊充當港超榜。介面會明確標示「示範資料」。
export const SAMPLE_HKPL_STANDINGS = [
  { team: '傑志', played: 10, won: 8, drawn: 1, lost: 1, gf: 24, ga: 8, gd: 16, points: 25 },
  { team: '理文', played: 10, won: 7, drawn: 2, lost: 1, gf: 22, ga: 9, gd: 13, points: 23 },
  { team: '東方', played: 10, won: 7, drawn: 1, lost: 2, gf: 20, ga: 11, gd: 9, points: 22 },
  { team: '大埔', played: 10, won: 6, drawn: 2, lost: 2, gf: 18, ga: 10, gd: 8, points: 20 },
  { team: '南區', played: 10, won: 5, drawn: 3, lost: 2, gf: 15, ga: 11, gd: 4, points: 18 },
  { team: '九龍城', played: 10, won: 4, drawn: 2, lost: 4, gf: 14, ga: 15, gd: -1, points: 14 },
  { team: '北區', played: 10, won: 3, drawn: 2, lost: 5, gf: 11, ga: 16, gd: -5, points: 11 },
  { team: '流浪', played: 10, won: 2, drawn: 2, lost: 6, gf: 9, ga: 18, gd: -9, points: 8 },
  { team: '港會', played: 10, won: 0, drawn: 1, lost: 9, gf: 5, ga: 28, gd: -23, points: 1 },
];
