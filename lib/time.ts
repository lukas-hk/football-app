// 所有時間一律用香港時間（Asia/Hong_Kong）顯示。
// football-data.org 回傳 UTC 時間，必須明確轉換，絕不用瀏覽器 / 伺服器預設時區。
export const HK_TZ = 'Asia/Hong_Kong';

/** 完整日期時間，例：2026/12/8 下午8:00 */
export function hkDateTime(d: string | number | Date): string {
  return new Date(d).toLocaleString('zh-HK', { timeZone: HK_TZ });
}

/** 時間，例：下午8:00 */
export function hkTime(d: string | number | Date): string {
  return new Date(d).toLocaleTimeString('zh-HK', { timeZone: HK_TZ });
}

/** 日期，例：2026/12/8 */
export function hkDate(d: string | number | Date): string {
  return new Date(d).toLocaleDateString('zh-HK', { timeZone: HK_TZ });
}

/** 香港今日日期（YYYY-MM-DD），供 API 查詢用 */
export function hkToday(offsetDays = 0): string {
  const now = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: HK_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
