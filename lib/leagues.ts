// football-data.org 聯賽代碼（免費版覆蓋以下聯賽；港超不在此 API 內，見下方註解）
export const LEAGUES = [
  { id: 'PL', code: 'PL', name: '英超', nameEn: 'Premier League', country: '英格蘭' },
  { id: 'PD', code: 'PD', name: '西甲', nameEn: 'La Liga', country: '西班牙' },
  { id: 'SA', code: 'SA', name: '意甲', nameEn: 'Serie A', country: '意大利' },
  { id: 'BL1', code: 'BL1', name: '德甲', nameEn: 'Bundesliga', country: '德國' },
  { id: 'FL1', code: 'FL1', name: '法甲', nameEn: 'Ligue 1', country: '法國' },
  { id: 'CL', code: 'CL', name: '歐聯', nameEn: 'UEFA Champions League', country: '歐洲' },
  { id: 'WC', code: 'WC', name: '世界盃', nameEn: 'FIFA World Cup', country: '全球' },
  { id: 'HKPL', code: 'HKPL', name: '港超聯', nameEn: 'Hong Kong Premier League', country: '香港', local: true },
] as const;
export type LeagueCode = (typeof LEAGUES)[number]['code'];
