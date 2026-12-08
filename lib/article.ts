// 站內閱讀：伺服器端抓取原文網頁，抽出正文，英文文章翻譯成香港繁體中文。
// 絕不虛構文章內容：抓唔到 / 抽唔到正文（付費牆、403、純 JS 頁面）就回傳 null，
// 頁面會顯示友善提示 + 原文連結作後備。
// 翻譯沿用 lib/news.ts 的免費 Google 端點 + 香港用詞修正 + 球員/球隊中文名對照，
// 文章全文經記憶體快取 1 小時，唔會每次開啟都重抓重譯。
import { translateToZhHK, type NewsItem } from '@/lib/news';

export type Article = {
  title: string; // 顯示標題（香港繁體中文）
  originalTitle?: string | null;
  translated: boolean;
  paragraphs: string[]; // 已翻譯（或原文）正文段落
  originalParagraphs?: string[] | null; // 翻譯後才有原文段落（首 3 段，僅供對照）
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

  if (lang === 'zh') {
    const article: Article = {
      title: displayTitle,
      originalTitle: null,
      translated: false,
      paragraphs,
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
    source: item.source,
    sourceEn: item.sourceEn,
    pubDate: item.pubDate,
    link: item.link,
    lang: 'en',
  };
  articleCache.set(item.link, { article, at: Date.now() });
  return article;
}
