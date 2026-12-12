// 聯賽列表（顯示順序 = 頂部膠囊列順序）。
// football-data.org 免費版覆蓋其中大部分；港超不在此 API 內（見 local 註解），
// 部分小聯賽免費版未必覆蓋，呼叫失敗時頁面會顯示已標示的示範 / 未有數據提示。
export const LEAGUES = [
  { id: 'HKPL', code: 'HKPL', name: '港超聯', nameEn: 'Hong Kong Premier League', country: '香港', local: true },
  { id: 'PL', code: 'PL', name: '英超', nameEn: 'Premier League', country: '英格蘭' },
  { id: 'PD', code: 'PD', name: '西甲', nameEn: 'La Liga', country: '西班牙' },
  { id: 'BL1', code: 'BL1', name: '德甲', nameEn: 'Bundesliga', country: '德國' },
  { id: 'SA', code: 'SA', name: '意甲', nameEn: 'Serie A', country: '意大利' },
  { id: 'FL1', code: 'FL1', name: '法甲', nameEn: 'Ligue 1', country: '法國' },
  { id: 'CL', code: 'CL', name: '歐聯', nameEn: 'UEFA Champions League', country: '歐洲' },
  { id: 'EL', code: 'EL', name: '歐霸', nameEn: 'UEFA Europa League', country: '歐洲' },
  { id: 'DED', code: 'DED', name: '荷甲', nameEn: 'Eredivisie', country: '荷蘭' },
  { id: 'PPL', code: 'PPL', name: '葡超', nameEn: 'Primeira Liga', country: '葡萄牙' },
  { id: 'SPL', code: 'SPL', name: '蘇超', nameEn: 'Scottish Premiership', country: '蘇格蘭' },
  { id: 'TSL', code: 'TSL', name: '土超', nameEn: 'Süper Lig', country: '土耳其' },
  { id: 'J1', code: 'J1', name: '日職', nameEn: 'J1 League', country: '日本' },
  { id: 'MLS', code: 'MLS', name: '美職', nameEn: 'Major League Soccer', country: '美國' },
  { id: 'WC', code: 'WC', name: '世界盃', nameEn: 'FIFA World Cup', country: '全球' },
] as const;
export type LeagueCode = (typeof LEAGUES)[number]['code'];

/** 頂部膠囊列的 14 個聯賽（不包括世界盃）。 */
export const CAPSULE_LEAGUES = LEAGUES.slice(0, 14);

/** 賽事（聯賽 / 盃賽）中文名：先按 football-data.org 代碼，再按英文名後備。
 *  對照表無嘅回傳英文原名，唔編造。 */
const COMPETITION_ZH_BY_CODE: Record<string, string> = {
  PL: '英超', ELC: '英冠', PD: '西甲', BL1: '德甲', BL2: '德乙',
  SA: '意甲', FL1: '法甲', FL2: '法乙', DED: '荷甲', PPL: '葡超',
  CL: '歐聯', EL: '歐霸', ECL: '歐協聯', WC: '世界盃', EC: '歐洲國家盃',
  BSA: '巴甲', CLI: '南美自由盃', MLS: '美職', SPL: '蘇超', TSL: '土超',
  J1: '日職', FAC: '英格蘭足總盃', EFL: '英格蘭聯賽盃',
};
const COMPETITION_ZH_BY_NAME: Record<string, string> = {
  'Premier League': '英超', Championship: '英冠', 'La Liga': '西甲',
  'Primera Division': '西甲', Bundesliga: '德甲', '2. Bundesliga': '德乙',
  'Serie A': '意甲', 'Serie B': '意乙', 'Ligue 1': '法甲', 'Ligue 2': '法乙',
  Eredivisie: '荷甲', 'Primeira Liga': '葡超',
  'UEFA Champions League': '歐聯', 'UEFA Europa League': '歐霸',
  'UEFA Europa Conference League': '歐協聯', 'FIFA World Cup': '世界盃',
  'Campeonato Brasileiro Série A': '巴甲', 'Copa Libertadores': '南美自由盃',
};
export function competitionZh(code?: string | null, name?: string | null): string {
  if (code && COMPETITION_ZH_BY_CODE[code]) return COMPETITION_ZH_BY_CODE[code];
  if (name && COMPETITION_ZH_BY_NAME[name]) return COMPETITION_ZH_BY_NAME[name];
  return name ?? code ?? '其他賽事';
}
