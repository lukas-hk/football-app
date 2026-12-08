// 站內閱讀：伺服器端抓取原文網頁，抽出正文，英文文章翻譯成香港繁體中文。
// 絕不虛構文章內容：抓唔到 / 抽唔到正文（付費牆、403、純 JS 頁面）就回傳 null，
// 頁面會顯示友善提示 + 原文連結作後備。
// 翻譯沿用 lib/news.ts 的免費 Google 端點 + 香港用詞修正 + 球員/球隊中文名對照，
// 文章全文經記憶體快取 1 小時，唔會每次開啟都重抓重譯。
import { translateToZhHK, type NewsItem } from '@/lib/news';

export type ArticleImage = { url: string; alt: string };

export type Article = {
  title: string; // 顯示標題（香港繁體中文）
  originalTitle?: string | null;
  translated: boolean;
  paragraphs: string[]; // 已翻譯（或原文）正文段落
  originalParagraphs?: string[] | null; // 翻譯後才有原文段落（首 3 段，僅供對照）
  images: ArticleImage[]; // 原文 1–2 張圖（主圖 + 一張內文圖），原出版商圖片，hotlink 原連結
  source: string;
  sourceEn: string;
  pubDate: string;
  link: string;
  lang: 'zh' | 'en';
};

const ARTICLE_TTL_MS = 3600 * 1000;
const articleCache = new Map<string, { article: Article; at: number }>();

const BROWSER_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)));
}

function stripTags(s: string): string {
  return decodeEntities(s.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

// 版權 / 訂閱 / 分享 / 相關連結等非正文段落，一律剔除。
const BOILERPLATE_RE =
  /cookie|cookies|訂閱|subscribe|newsletter|版權|copyright|all rights reserved|分享|share this|follow us|相關新聞|相關文章|read more|閱讀更多|廣告|advertisement|讚好|like us on|下載|download the app|登入|sign in|register|註冊|留言|comment|上一篇|下一篇/i;

function isBoilerplate(text: string): boolean {
  if (text.length < 30) return true;
  return BOILERPLATE_RE.test(text);
}

/** 取最長的指定標籤區塊（避開廣告用的細 <article class="ad-300"> 等區塊）。 */
function longestBlock(html: string, tag: string): string {
  const re = new RegExp(`<${tag}[\\s>][\\s\\S]*?<\\/${tag}>`, 'gi');
  let best = '';
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    if (m[0].length > best.length) best = m[0];
  }
  return best;
}

/** 抽出正文：優先最長 <article>，其次最長 <main>，否則取最大文字區塊；只保留 <p> / <h2> / <h3> 段落。 */
function extractParagraphs(html: string): string[] {
  let container = '';
  const article = longestBlock(html, 'article');
  const main = longestBlock(html, 'main');
  if (article) container = article;
  else if (main) container = main;
  else container = html;

  // 移除非正文元素（連同內容）。
  container = container.replace(/<(script|style|noscript|svg|form|nav|header|footer|aside|figure|figcaption|iframe|button)[\s>][\s\S]*?<\/\1>/gi, ' ');
  // 移除廣告 / 分享 / 相關 / 評論區塊（按 class / id 判斷，限同名閉合標籤內）。
  container = container.replace(/<(div|section|aside)[^>]+(?:class|id)=["'][^"']*(?:ad-|advert|share|related|recommend|comment|newsletter|sidebar|paywall|subscribe)[^"']*["'][^>]*>[\s\S]*?<\/\1>/gi, ' ');

  const blocks = container.match(/<(p|h2|h3)[^>]*>([\s\S]*?)<\/\1>/gi) ?? [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const b of blocks) {
    const text = stripTags(b.replace(/<(a|strong|em|span|b|i)[^>]*>/gi, ' '));
    if (isBoilerplate(text)) continue;
    const key = text.slice(0, 80).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length >= 50) break;
  }
  return out;
}

// ── 原文圖片：最多 2 張（主圖 + 一張內文圖），hotlink 原連結，唔下載唔轉存 ──
// 優先 og:image / twitter:image 作主圖，其次正文內 <img>；
// 過濾 logo / 圖示 / 廣告 / 追蹤像素 / 細圖（寬或高 < 200px 有標示時剔除）。
function extractImages(html: string, baseUrl: string): ArticleImage[] {
  const seen = new Set<string>();
  const out: ArticleImage[] = [];
  const resolve = (src: string): string | null => {
    try {
      const u = new URL(src, baseUrl);
      return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null;
    } catch {
      return null;
    }
  };
  const isJunk = (url: string, alt: string): boolean => {
    const lower = url.toLowerCase();
    if (lower.startsWith('data:')) return true;
    if (/\.(svg|gif)(\?|$)/.test(lower)) return true;
    if (/logo|icon|avatar|sprite|pixel|tracking|1x1|placeholder|blank|advert|ad-|doubleclick|scorecardresearch|content-reactions|check\.png/i.test(lower)) return true;
    // 分享 / 複製連結等介面小圖（alt 提示），一律剔除。
    if (/copy link|share|facebook|twitter|whatsapp|menu|search|close|play video/i.test(alt)) return true;
    // URL 參數註明寬或高少於 200px 的縮圖 / 圖示（例如 ESPN combiner &h=80&w=80）。
    const dims = [...lower.matchAll(/[?&](?:w|h|width|height)=(\d+)/g)].map((m) => Number(m[1]));
    if (dims.length > 0 && dims.every((d) => d > 0 && d < 200)) return true;
    return false;
  };
  const push = (raw: string | null | undefined, alt: string): void => {
    if (!raw || out.length >= 2) return;
    const url = resolve(raw.trim());
    if (!url || isJunk(url, alt)) return;
    const key = url.split('#')[0];
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ url, alt: alt.slice(0, 120) });
  };

  // 主圖候選：og:image / twitter:image
  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
    ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  const tw = html.match(/<meta[^>]+(?:name|property)=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)
    ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["']twitter:image["']/i);
  push(og?.[1], '');
  if (out.length < 2) push(tw?.[1], '');

  // 內文圖片：喺最長 <article> / <main> 區塊內搵（未剔除 figure 前）。
  let container = longestBlock(html, 'article') || longestBlock(html, 'main') || html;
  const imgRe = /<img[^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = imgRe.exec(container)) !== null && out.length < 2) {
    const tag = m[0];
    const src = tag.match(/(?:data-src|src)=["']([^"']+)["']/i)?.[1];
    const alt = tag.match(/alt=["']([^"']*)["']/i)?.[1] ?? '';
    const w = Number(tag.match(/width=["']?(\d+)/i)?.[1] ?? 0);
    const h = Number(tag.match(/height=["']?(\d+)/i)?.[1] ?? 0);
    if ((w && w < 200) || (h && h < 200)) continue;
    push(src, alt);
  }
  return out;
}

function extractTitle(html: string): string | null {
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)
    ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i);
  if (og) return stripTags(og[1]);
  const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (t) return stripTags(t[1]).replace(/\s*[-–|]\s*(BBC Sport|ESPN|體路|Sportsroad).*$/i, '');
  return null;
}

async function fetchHtml(url: string): Promise<string> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 10000);
  try {
    const res = await fetch(url, {
      signal: ctl.signal,
      headers: { 'User-Agent': BROWSER_UA, Accept: 'text/html,application/xhtml+xml' },
      redirect: 'follow',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(t);
  }
}

/** 粗略判斷語言：中文字符佔比過半即視為中文。 */
export function detectLang(text: string): 'zh' | 'en' {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const letters = (text.match(/[A-Za-z]/g) ?? []).length;
  return cjk >= letters ? 'zh' : 'en';
}

/** 抓取並翻譯一篇文章；失敗回傳 null（頁面顯示友善提示 + 原文連結）。 */
export async function fetchArticle(item: NewsItem): Promise<Article | null> {
  const hit = articleCache.get(item.link);
  if (hit && Date.now() - hit.at < ARTICLE_TTL_MS) return hit.article;

  let html: string;
  try {
    html = await fetchHtml(item.link);
  } catch {
    return null;
  }
  const paragraphs = extractParagraphs(html);
  // 正文太少（例如只得標題 / 付費牆）視為抽取失敗，唔扮有內文。
  if (paragraphs.length < 2) return null;

  const lang = detectLang(paragraphs.join(' '));
  const pageTitle = extractTitle(html);
  const displayTitle = item.title || pageTitle || '';
  // 原文圖片（最多 2 張）；RSS 縮圖作後備（文章頁無圖時用）。
  const images = extractImages(html, item.link);
  if (images.length === 0 && item.image) images.push({ url: item.image, alt: '' });

  if (lang === 'zh') {
    const article: Article = {
      title: displayTitle,
      originalTitle: null,
      translated: false,
      paragraphs,
      images,
      source: item.source,
      sourceEn: item.sourceEn,
      pubDate: item.pubDate,
      link: item.link,
      lang: 'zh',
    };
    articleCache.set(item.link, { article, at: Date.now() });
    return article;
  }

  // 英文：逐段翻譯（每段已有 24 小時翻譯快取；失敗的段落保留原文）。
  const translated = await Promise.all(
    paragraphs.map(async (p) => {
      const zh = await translateToZhHK(p);
      return zh && zh !== p ? zh : p;
    }),
  );
  const anyTranslated = translated.some((p, i) => p !== paragraphs[i]);
  // 直接用 url 傳入、無標題 metadata 時，用原文頁標題，唔翻譯空字串。
  const titleZh = item.translated
    ? item.title
    : displayTitle
      ? await translateToZhHK(displayTitle)
      : null;

  const article: Article = {
    title: titleZh && titleZh !== displayTitle ? titleZh : displayTitle,
    originalTitle: item.originalTitle ?? (item.title || displayTitle),
    translated: anyTranslated || !!titleZh,
    paragraphs: translated,
    originalParagraphs: anyTranslated ? paragraphs.slice(0, 3) : null,
    images,
    source: item.source,
    sourceEn: item.sourceEn,
    pubDate: item.pubDate,
    link: item.link,
    lang: 'en',
  };
  articleCache.set(item.link, { article, at: Date.now() });
  return article;
}
