// 真新聞：伺服器端抓取免費 RSS，英文標題翻譯成香港繁體中文。
// 來源：體路（香港，繁體，原文顯示）、BBC Sport / ESPN（英文，翻譯後顯示）。
// 翻譯用 Google 免費 translate.googleapis.com 端點（無金鑰），
// 連同 RSS 結果快取（Next revalidate 480 秒 = 8 分鐘 + 翻譯記憶體快取 24 小時），
// 絕不在每次頁面載入時重新翻譯。
// 所有新聞失敗時回傳空陣列，頁面顯示「暫時未能取得即時新聞」，絕不以示範資料充當真新聞。
import { createHash } from 'crypto';
import { ZH_NAMES_MAP } from '@/lib/player-names';
import { SEARCHABLE_TEAMS } from '@/lib/team-names';

export type NewsItem = {
  id: string; // 連結的穩定 hash（供站內閱讀 /news/[id] 用）
  title: string; // 顯示標題（香港繁體中文）
  originalTitle?: string | null; // 英文原文（翻譯後才有）
  translated: boolean;
  link: string;
  source: string;
  sourceEn: string;
  pubDate: string; // ISO，顯示時轉香港時間
  excerpt: string;
  summary?: string | null; // RSS 描述全文（最多約 400 字），站內閱讀抓唔到全文時作摘要後備
  image?: string | null; // RSS 提供的原圖連結（media:content / enclosure / 描述內 <img>），無圖則 null，絕不虛構
};

const FEEDS: { url: string; source: string; sourceEn: string; lang: 'zh' | 'en'; googleNews?: boolean }[] = [
  { url: 'https://www.sportsroad.hk/feed/', source: '體路', sourceEn: 'Sportsroad', lang: 'zh' },
  // Google 新聞（香港）聚合：補充香港繁體新聞（體路 / 東網 / Now Sports 等），
  // 直接抓取體路會被其伺服器以 403 攔截（只針對數據中心 IP，瀏覽器正常），
  // 此聚合源經伺服器可正常取用，來源以 RSS <source> 的原出處顯示，連結去原文。
  { url: 'https://news.google.com/rss/search?q=%E8%B6%B3%E7%90%83&hl=zh-HK&gl=HK&ceid=HK:zh-Hant', source: '', sourceEn: '', lang: 'zh', googleNews: true },
  { url: 'https://feeds.bbci.co.uk/sport/football/rss.xml', source: 'BBC 體育', sourceEn: 'BBC Sport', lang: 'en' },
  { url: 'https://www.espn.com/espn/rss/soccer/news', source: 'ESPN', sourceEn: 'ESPN', lang: 'en' },
];

const MAX_ITEMS = 50;
const REVALIDATE_S = 480; // 8 分鐘更新一次：伺服器端每 480 秒先重新抓一次 RSS，所有用戶共用同一份快取，唔會每人重抓，唔會轟炸來源網站

// ── 賭波內容過濾：本 App 絕不提供任何賠率或博彩內容，
//    標題 / 摘要 / 來源含有以下字詞的新聞一律唔顯示 ──
const GAMBLING_RE =
  /賠率|盤口|讓球|波膽|半全場|串關|運彩|投注|下注|賭波|彩票|派彩|貼士|贏錢|獎金|博彩|odds|betting|bookmaker|wager|best bets|accumulator/i;
export function isGamblingContent(text: string): boolean {
  return GAMBLING_RE.test(text);
}

/** 由連結產生穩定 id，供站內閱讀用。 */
export function newsId(link: string): string {
  return createHash('sha256').update(link).digest('hex').slice(0, 16);
}

// ── 小工具 ──
function stripCdata(s: string): string {
  return s.replace(/^<!\[CDATA\[|\]\]>$/g, '').trim();
}
function decodeEntities(s: string): string {
  // 注意次序：&amp; 先解，否則雙重編碼的 &amp;nbsp; 會殘留成 &nbsp;
  return s
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}
function stripTags(s: string): string {
  return s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function pickTag(xml: string, tag: string): string | null {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return m ? stripCdata(decodeEntities(m[1].trim())) : null;
}

// ── RSS 縮圖：優先 media:content / media:thumbnail / enclosure（圖片），
//    其次描述內第一張 <img>；過濾 logo / 圖示 / 追蹤像素 / 細圖，
//    搵唔到就回傳 null（卡片維持純文字，絕不補假圖）──
function isJunkImageUrl(url: string): boolean {
  if (!/^https?:\/\//i.test(url)) return true;
  if (url.startsWith('data:')) return true;
  const lower = url.toLowerCase();
  if (/\.(svg|gif)(\?|$)/.test(lower)) return true;
  if (/logo|icon|avatar|sprite|pixel|tracking|1x1|placeholder|blank/i.test(lower)) return true;
  return false;
}
function pickImage(xml: string): string | null {
  const candidates: string[] = [];
  // media:content / media:thumbnail（BBC、Google News 常有）
  const mediaRe = /<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/gi;
  let m: RegExpExecArray | null;
  while ((m = mediaRe.exec(xml)) !== null) candidates.push(decodeEntities(m[1]));
  // enclosure（圖片類型）
  const encRe = /<enclosure[^>]+url=["']([^"']+)["'][^>]*type=["']image\//gi;
  while ((m = encRe.exec(xml)) !== null) candidates.push(decodeEntities(m[1]));
  // 描述內第一張 <img>
  const desc = pickTag(xml, 'description') ?? '';
  const imgRe = /<img[^>]+src=["']([^"']+)["']/gi;
  while ((m = imgRe.exec(desc)) !== null) candidates.push(decodeEntities(m[1]));
  for (const url of candidates) {
    if (!isJunkImageUrl(url)) return url.trim();
  }
  return null;
}
async function fetchWithTimeout(url: string, ms: number): Promise<string> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: ctl.signal,
      headers: { 'User-Agent': 'Qiushen/1.0 (football news reader)', Accept: 'application/rss+xml, application/xml, text/xml' },
      next: { revalidate: REVALIDATE_S },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (e) {
    // 部分網站會攔截非瀏覽器 UA，改用瀏覽器 UA 再試一次。
    clearTimeout(t);
    const ctl2 = new AbortController();
    const t2 = setTimeout(() => ctl2.abort(), ms);
    try {
      const res = await fetch(url, {
        signal: ctl2.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
          Accept: 'application/rss+xml, application/xml, text/xml, */*',
        },
        next: { revalidate: REVALIDATE_S },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } finally {
      clearTimeout(t2);
    }
  } finally {
    clearTimeout(t);
  }
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ── 香港慣用詞修正（只做穩陣的常見例子，唔亂改）──
const HK_FIXES: [RegExp, string][] = [
  [/視頻/g, '影片'],
  [/軟件/g, '軟件'],
  [/網絡/g, '網絡'],
  [/信息/g, '資訊'],
  [/俱樂部/g, '球會'],
  [/進球/g, '入球'],
];
function hkFix(s: string): string {
  let out = s;
  for (const [re, rep] of HK_FIXES) out = out.replace(re, rep);
  return out;
}

// ── 翻譯前先將已知球員 / 球隊英文名換成香港中文名，
//    等 Google 唔會將佢哋譯成內地普通話譯音（例如夏蘭特變哈蘭德）──
function preSubstituteNames(text: string): string {
  let out = text;
  const entries = Object.entries(ZH_NAMES_MAP).sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of entries) {
    out = out.replace(new RegExp(`\\b${escapeRegExp(en)}\\b`, 'gi'), zh);
  }
  for (const t of SEARCHABLE_TEAMS) {
    out = out.replace(new RegExp(`\\b${escapeRegExp(t.en)}\\b`, 'gi'), t.zh);
  }
  return out;
}

// ── 翻譯（主：Google 免費端點；後備：MyMemory 免費 API；記憶體快取 24 小時）──
const translateCache = new Map<string, { text: string; at: number }>();
const TRANSLATE_TTL_MS = 24 * 3600 * 1000;

async function translateGoogle(text: string): Promise<string | null> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 4000);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-TW&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, { signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) return null;
    const data = await res.json();
    const out = (data?.[0] ?? []).map((seg: any) => seg?.[0] ?? '').join('').trim();
    return out || null;
  } catch {
    return null;
  }
}

async function translateMyMemory(text: string): Promise<string | null> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 4000);
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh-TW`;
    const res = await fetch(url, { signal: ctl.signal });
    clearTimeout(t);
    if (!res.ok) return null;
    const data = await res.json();
    const out = (data?.responseData?.translatedText ?? '').trim();
    if (!out || data?.responseStatus !== 200) return null;
    return out;
  } catch {
    return null;
  }
}

export async function translateToZhHK(text: string): Promise<string | null> {
  const hit = translateCache.get(text);
  if (hit && Date.now() - hit.at < TRANSLATE_TTL_MS) return hit.text;
  const out = (await translateGoogle(text)) ?? (await translateMyMemory(text));
  if (!out) return null;
  const fixed = hkFix(out);
  translateCache.set(text, { text: fixed, at: Date.now() });
  return fixed;
}

// ── 抓取 + 翻譯 ──
export async function fetchNews(): Promise<NewsItem[]> {
  const settled = await Promise.allSettled(FEEDS.map((f) => fetchWithTimeout(f.url, 6000)));
  const raw: (NewsItem & { lang: 'zh' | 'en' })[] = [];
  settled.forEach((r, i) => {
    if (r.status !== 'fulfilled') return;
    const feed = FEEDS[i];
    const items = r.value.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
    for (const xml of items.slice(0, 15)) {
      let title = pickTag(xml, 'title');
      const link = pickTag(xml, 'link');
      if (!title || !link) continue;
      // Google 新聞聚合：來源取 <source> 原出處，標題去掉尾部「 - 出處」。
      let source = feed.source;
      let sourceEn = feed.sourceEn;
      if (feed.googleNews) {
        source = pickTag(xml, 'source') ?? '香港新聞';
        sourceEn = source;
        title = stripTags(title).replace(new RegExp(`\\s*-\\s*${escapeRegExp(source)}\\s*$`), '');
      }
      const desc = pickTag(xml, 'description') ?? '';
      const pub = pickTag(xml, 'pubDate');
      // 賭波 / 賠率文章一律過濾，唔入新聞列表。
      if (isGamblingContent(`${title} ${desc} ${source}`)) continue;
      raw.push({
        id: newsId(stripTags(link)),
        title: stripTags(title),
        translated: false,
        link: stripTags(link),
        source,
        sourceEn,
        pubDate: pub ? new Date(pub).toISOString() : new Date().toISOString(),
        excerpt: stripTags(desc).slice(0, 120),
        // Google 新聞聚合的描述尾部會附帶出處名（「標題  出處」），摘要去掉佢，唔重複顯示。
        summary: (feed.googleNews
          ? stripTags(desc).replace(new RegExp(`\\s*${escapeRegExp(source)}\\s*$`), '')
          : stripTags(desc)).trim().slice(0, 400) || null,
        image: pickImage(xml),
        lang: feed.lang,
      });
    }
  });
  // 最新先，過濾重複標題
  raw.sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate));
  const seen = new Set<string>();
  const deduped = raw.filter((n) => {
    const k = n.title.toLowerCase().slice(0, 60);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, MAX_ITEMS);

  // 翻譯英文項目（並行，各自有 timeout；失敗就顯示原文 +「原文」）
  const out: NewsItem[] = await Promise.all(
    deduped.map(async (n) => {
      if (n.lang === 'zh') return { ...n, translated: false } as NewsItem;
      const pre = preSubstituteNames(n.title);
      const zh = await translateToZhHK(pre);
      if (zh && zh !== n.title) {
        const zhExcerpt = n.excerpt ? await translateToZhHK(preSubstituteNames(n.excerpt)) : '';
        return { ...n, title: zh, originalTitle: n.title, translated: true, excerpt: zhExcerpt ?? '' } as NewsItem;
      }
      return { ...n, originalTitle: n.title, translated: false } as NewsItem;
    }),
  );
  return out;
}
