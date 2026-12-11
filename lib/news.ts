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

// ── 香港慣用詞修正：將 Google 翻譯（台灣 / 內地用詞）
//    及內地來源標題的用詞，統一改成香港繁體慣用寫法。
//    翻譯後先做呢一步，因為 Google 有時會將預先代入的香港名
//    再「糾正」返內地寫法（例如美斯→梅西、阿仙奴→阿森納），
//    所以翻譯後修正先係可靠的一層。
//    排序：較長的詞先換，避免短詞誤傷長詞
//    （例如「歐洲國家聯賽」先於「國家聯賽」，「尤文圖斯」先於「尤文」）。
//    來源：香港馬會 / 香港體育媒體慣用譯名；只收錄有把握的詞，
//    唔確定的寧願唔換。──
const HK_TERM_FIXES: [string, string][] = [
  // ── 球隊（內地 / 台灣寫法 → 香港）──
  ['巴黎聖日耳曼', '巴黎聖日耳門'],
  ['巴黎圣日耳曼', '巴黎聖日耳門'],
  ['皇家马德里', '皇家馬德里'],
  ['皇马', '皇家馬德里'],
  ['皇馬', '皇家馬德里'],
  ['巴塞罗那', '巴塞隆拿'],
  ['巴塞隆納', '巴塞隆拿'],
  ['巴萨', '巴塞隆拿'],
  ['巴薩', '巴塞隆拿'],
  ['马德里竞技', '馬德里體育會'],
  ['馬德里競技', '馬德里體育會'],
  ['马竞', '馬德里體育會'],
  ['馬競', '馬德里體育會'],
  ['国际米兰', '國際米蘭'],
  ['國米', '國際米蘭'],
  ['国米', '國際米蘭'],
  ['AC米兰', 'AC米蘭'],
  ['尤文图斯', '祖雲達斯'],
  ['尤文圖斯', '祖雲達斯'],
  ['尤文', '祖雲達斯'],
  ['那不勒斯', '拿玻里'],
  ['多特蒙德', '多蒙特'],
  ['勒沃库森', '利華古遜'],
  ['勒沃庫森', '利華古遜'],
  ['莱比锡', 'RB萊比錫'],
  ['法兰克福', '法蘭克福'],
  ['斯图加特', '史特加'],
  ['斯圖加特', '史特加'],
  ['门兴', '慕遜加柏'],
  ['門興', '慕遜加柏'],
  ['沃尔夫斯堡', '禾夫斯堡'],
  ['沃爾夫斯堡', '禾夫斯堡'],
  ['霍芬海姆', '賀芬咸'],
  ['弗莱堡', '弗賴堡'],
  ['拉齐奥', '拉素'],
  ['拉齊奧', '拉素'],
  ['亚特兰大', '阿特蘭大'],
  ['亞特蘭大', '阿特蘭大'],
  ['佛罗伦萨', '費倫天拿'],
  ['佛羅倫薩', '費倫天拿'],
  ['乌迪内斯', '烏甸尼斯'],
  ['烏迪內斯', '烏甸尼斯'],
  ['热那亚', '熱拿亞'],
  ['熱那亞', '熱拿亞'],
  ['都灵', '拖連奴'],
  ['都靈', '拖連奴'],
  ['皇家社会', '皇家蘇斯達'],
  ['皇家社會', '皇家蘇斯達'],
  ['塞维利亚', '西維爾'],
  ['塞維利亞', '西維爾'],
  ['瓦伦西亚', '華倫西亞'],
  ['瓦倫西亞', '華倫西亞'],
  ['比利亚雷亚尔', '維拉利爾'],
  ['比利亞雷亞爾', '維拉利爾'],
  ['皇家贝蒂斯', '皇家貝迪斯'],
  ['贝蒂斯', '皇家貝迪斯'],
  ['毕尔巴鄂', '畢爾包'],
  ['畢爾巴鄂', '畢爾包'],
  ['赫塔菲', '基達菲'],
  ['马洛卡', '馬略卡'],
  ['馬洛卡', '馬略卡'],
  ['奥萨苏纳', '奧沙辛拿'],
  ['奧薩蘇納', '奧沙辛拿'],
  ['塞尔塔', '切爾達'],
  ['塞爾塔', '切爾達'],
  ['西班牙人队', '愛斯賓奴'],
  ['西班牙人隊', '愛斯賓奴'],
  ['巴列卡诺', '華歷簡奴'],
  ['巴列卡諾', '華歷簡奴'],
  ['阿拉维斯', '艾拉維斯'],
  ['阿拉維斯', '艾拉維斯'],
  ['吉罗纳', '赫羅納'],
  ['吉羅納', '赫羅納'],
  ['阿森纳', '阿仙奴'],
  ['阿森納', '阿仙奴'],
  ['切尔西', '車路士'],
  ['切爾西', '車路士'],
  ['曼联', '曼聯'],
  ['热刺', '熱刺'],
  ['托特纳姆热刺', '熱刺'],
  ['托特納姆熱刺', '熱刺'],
  ['托特纳姆', '熱刺'],
  ['托特納姆', '熱刺'],
  ['托登罕熱刺', '熱刺'],
  ['托登罕', '熱刺'],
  // ── 球員 / 教練（內地寫法 → 香港馬會式譯音）──
  ['梅西', '美斯'],
  ['C罗', 'C朗'],
  ['C羅', 'C朗'],
  ['姆巴佩', '麥巴比'],
  ['哈兰德', '夏蘭特'],
  ['哈蘭德', '夏蘭特'],
  ['凯恩', '簡尼'],
  ['凱恩', '簡尼'],
  ['萨拉赫', '沙拿'],
  ['薩拉赫', '沙拿'],
  ['德布劳内', '迪布尼'],
  ['德布勞內', '迪布尼'],
  ['贝林厄姆', '比寧咸'],
  ['貝林厄姆', '比寧咸'],
  ['维尼修斯', '雲尼斯奧斯'],
  ['維尼修斯', '雲尼斯奧斯'],
  ['亚马尔', '耶馬'],
  ['亞馬爾', '耶馬'],
  ['穆西亚拉', '梅斯亞拉'],
  ['穆西亞拉', '梅斯亞拉'],
  ['帕尔默', '彭馬'],
  ['帕爾默', '彭馬'],
  ['福登', '科頓'],
  ['范戴克', '雲迪克'],
  ['范迪克', '雲迪克'],
  ['阿诺德', '阿諾'],
  ['阿諾德', '阿諾'],
  ['莱万多夫斯基', '利雲度夫斯基'],
  ['萊萬多夫斯基', '利雲度夫斯基'],
  ['莱万', '利雲度夫斯基'],
  ['萊萬', '利雲度夫斯基'],
  ['奥德加德', '奧迪加特'],
  ['奧德加德', '奧迪加特'],
  ['厄德高', '奧迪加特'],
  ['内马尔', '尼馬'],
  ['內馬爾', '尼馬'],
  ['格列兹曼', '基沙文'],
  ['格列茲曼', '基沙文'],
  ['加布里埃爾', '加比爾'],
  ['阿爾德韋雷爾德', '艾達韋列特'],
  ['墨菲', '梅菲'],
  ['马雷斯卡', '馬利斯卡'],
  ['馬雷斯卡', '馬利斯卡'],
  ['恩佐', '安素'],
  ['贝佐斯', '貝索斯'],
  ['貝佐斯', '貝索斯'],
  ['萨维林', '沙維林'],
  ['薩維林', '沙維林'],
  ['鲁尼', '朗尼'],
  ['魯尼', '朗尼'],
  ['豪尔赫', '佐治'],
  ['豪爾赫', '佐治'],
  ['克鲁塞罗', '高士路'],
  ['克魯塞羅', '高士路'],
  ['波切蒂诺', '普捷天奴'],
  ['波切蒂諾', '普捷天奴'],
  ['瓜迪奥拉', '哥迪奧拿'],
  ['瓜迪奧拉', '哥迪奧拿'],
  ['阿尔特塔', '阿迪達'],
  ['阿爾特塔', '阿迪達'],
  ['克洛普', '高普'],
  ['安切洛蒂', '安察洛堤'],
  ['穆里尼奥', '摩連奴'],
  ['穆里尼奧', '摩連奴'],
  ['滕哈赫', '坦赫格'],
  ['滕哈格', '坦赫格'],
  ['阿莫林', '阿摩廉'],
  ['斯洛特', '史諾'],
  ['埃梅里', '艾美利'],
  // ── 一般足球 / 通用詞（內地 / 台灣寫法 → 香港）──
  ['视频', '影片'],
  ['視頻', '影片'],
  ['软件', '軟件'],
  ['网络', '網絡'],
  ['信息', '資訊'],
  ['计划', '計劃'],
  ['计画', '計劃'],
  ['計畫', '計劃'],
  ['俱乐部', '球會'],
  ['俱樂部', '球會'],
  ['进球', '入球'],
  ['進球', '入球'],
  ['逆转胜', '反勝'],
  ['逆轉勝', '反勝'],
  ['比赛', '比賽'],
  ['联赛', '聯賽'],
  ['冠军', '冠軍'],
  ['球员', '球員'],
  ['教练', '教練'],
  ['赛季', '球季'],
  ['賽季', '球季'],
  ['转会', '轉會'],
  ['伤停', '傷停'],
  ['首发', '正選'],
  ['首發', '正選'],
  ['替补', '後備'],
  ['替補', '後備'],
  ['点球', '十二碼'],
  ['點球', '十二碼'],
  ['乌龙', '烏龍'],
  ['红牌', '紅牌'],
  ['黄牌', '黃牌'],
  ['半场', '半場'],
  ['加时', '加時'],
  ['公佈', '公布'],
  ['彩排', '綵排'],
  ['欧洲国家联赛', '歐國聯'],
  ['歐洲國家聯賽', '歐國聯'],
  ['国家联赛', '歐國聯'],
  ['國家聯賽', '歐國聯'],
  ['欧足总', '歐洲足協'],
  ['歐足總', '歐洲足協'],
  ['欧足联', '歐洲足協'],
  ['歐足聯', '歐洲足協'],
  ['流浪者队', '格拉斯哥流浪'],
  ['流浪者隊', '格拉斯哥流浪'],
  ['流浪者', '格拉斯哥流浪'],
  ['希伯尼安', '喜伯年'],
  ['索马里亚', '索馬里'],
  ['索馬利亞', '索馬里'],
  ['诺茨郡', '諾士郡'],
  ['諾茨郡', '諾士郡'],
  ['吉斯利', '基斯利'],
  ['美国职业足球大联盟杯', '美職聯盃'],
  ['美國職業足球大聯盟盃', '美職聯盃'],
  ['美国职业足球大联盟', '美職聯'],
  ['美國職業足球大聯盟', '美職聯'],
  ['扩张', '擴充'],
  ['擴張', '擴充'],
  ['伤病', '傷患'],
  ['傷病', '傷患'],
  ['集锦', '精華'],
  ['集錦', '精華'],
  ['回放', '重溫'],
  ['租借', '外借'],
  ['经纪人', '經理人'],
  ['經紀人', '經理人'],
  ['阵型', '陣式'],
  ['陣型', '陣式'],
  ['头球', '頭槌'],
  ['頭球', '頭槌'],
  ['任意球', '罰球'],
  ['假摔', '插水'],
  ['视频助理裁判', '視像助理裁判'],
  ['視頻助理裁判', '視像助理裁判'],
  ['发布会', '記者會'],
  ['發佈會', '記者會'],
  ['官宣', '官方宣布'],
  ['跟队记者', '隨隊記者'],
  ['跟隊記者', '隨隊記者'],
  ['评论员', '評述員'],
  ['評論員', '評述員'],
  ['客场', '作客'],
  ['客場', '作客'],
  ['德比', '打吡'],
  ['保级', '護級'],
  ['保級', '護級'],
  ['降级', '降班'],
  ['降級', '降班'],
  ['升级', '升班'],
  ['升級', '升班'],
  ['争冠', '爭標'],
  ['爭冠', '爭標'],
  ['連平', '連和'],
  ['平局', '和局'],
  ['打平', '打和'],
  ['战平', '賽和'],
  ['戰平', '賽和'],
  ['逼平', '逼和'],
  ['逆转', '反勝'],
  ['逆轉', '反勝'],
  ['禁赛', '停賽'],
  ['禁賽', '停賽'],
  ['财务公平', '財政公平'],
  ['財務公平', '財政公平'],
  ['欧冠联赛', '歐聯'],
  ['歐冠聯賽', '歐聯'],
  ['欧冠杯', '歐聯'],
  ['歐冠盃', '歐聯'],
  ['欧冠', '歐聯'],
  ['歐冠', '歐聯'],
  ['歐洲冠軍聯賽', '歐聯'],
  ['冠軍聯賽', '歐聯'],
  ['歐洲協會聯賽', '歐協聯'],
  ['拿波利', '拿玻里'],
  ['執行長', '行政總裁'],
  ['欧联杯', '歐霸盃'],
  ['歐聯盃', '歐霸盃'],
  ['草皮', '草地'],
  ['净胜球', '得失球差'],
  ['淨勝球', '得失球差'],
];
// 需用正則處理的短詞（避免誤傷已有完整寫法）：
// 巴塞（但唔包括已有「巴塞隆拿 / 巴塞隆納」）、拜仁（唔包括「拜仁慕尼黑」）、
// 貝迪斯（唔包括已有「皇家貝迪斯」）、萊比錫（唔包括已有「RB萊比錫」）。
// 注意：翻譯前預換 / Google 譯文經常寫成「RB 萊比錫」「皇家 貝迪斯」（中間有空格），
// 唔先合併的話，後面 (?<!RB) / (?<!皇家) 會誤判（前面係空格唔係 RB），變成「RB RB萊比錫」。
const HK_TERM_REGEX_FIXES: [RegExp, string][] = [
  [/巴塞(?!隆拿|隆納)/g, '巴塞隆拿'],
  [/拜仁(?!慕尼黑)/g, '拜仁慕尼黑'],
  [/皇家\s+貝迪斯/g, '皇家貝迪斯'],
  [/(?<!皇家)貝迪斯/g, '皇家貝迪斯'],
  [/RB\s+萊比錫/g, 'RB萊比錫'],
  [/(?<!RB)萊比錫/g, 'RB萊比錫'],
];
const SORTED_TERM_FIXES = [...HK_TERM_FIXES].sort((a, b) => b[0].length - a[0].length);
export function hkFix(s: string): string {
  let out = s;
  for (const [from, to] of SORTED_TERM_FIXES) {
    if (from === to || !out.includes(from)) continue;
    out = out.split(from).join(to);
  }
  for (const [re, rep] of HK_TERM_REGEX_FIXES) out = out.replace(re, rep);
  return out;
}

// ── 翻譯前先將已知球員 / 球隊英文名換成香港中文名，
//    等 Google 唔會將佢哋譯成內地普通話譯音（例如夏蘭特變哈蘭德）。
//    注意：英文標題經常只寫姓氏（"Messi"、"Haaland"、"Pochettino"），
//    全名對照表覆蓋唔到，所以另加姓氏 / 教練簡稱對照。
//    只收錄足球語境下無歧義的名字（唔收 "Son"、"Slot" 等英文常用字，
//    避免將 "his son"、"slot home" 等誤換）。──
const PRE_SUB_SHORT: Record<string, string> = {
  Messi: '美斯', Ronaldo: 'C朗', 'Mbappé': '麥巴比', Mbappe: '麥巴比',
  Haaland: '夏蘭特', Kane: '簡尼', Salah: '沙拿', 'De Bruyne': '迪布尼',
  Bellingham: '比寧咸', 'Vinícius': '雲尼斯奧斯', Vinicius: '雲尼斯奧斯',
  Yamal: '耶馬', Musiala: '梅斯亞拉', Palmer: '彭馬', Foden: '科頓',
  'Van Dijk': '雲迪克', Lewandowski: '利雲度夫斯基', Neymar: '尼馬',
  Griezmann: '基沙文', Rooney: '朗尼', Saka: '薩卡', Rice: '賴斯',
  'Ødegaard': '奧迪加特',
  Guardiola: '哥迪奧拿', Pochettino: '普捷天奴', Arteta: '阿迪達',
  Klopp: '高普', Ancelotti: '安察洛堤', Mourinho: '摩連奴',
  'Ten Hag': '坦赫格', Amorim: '阿摩廉', Emery: '艾美利', Maresca: '馬利斯卡',
  'Man Utd': '曼聯', Gunners: '阿仙奴',
};
// ── 翻譯前先將賽事名稱換成香港中文名，否則 Google 經常譯錯：
//    "Champions League" →「中超聯賽」，"UCL" →「倫敦大學學院」。
//    只收肯定無歧義的賽事名（唔收 "Championship"，英文常用字，
//    泛指「冠軍」時會誤換）。較長詞先換（例如先換 "UEFA Champions League"）──
const PRE_SUB_TERMS: Record<string, string> = {
  'UEFA Champions League': '歐聯', 'Europa Conference League': '歐協聯',
  'Chinese Super League': '中超', 'Champions League': '歐聯',
  'Europa League': '歐霸', 'Conference League': '歐協聯',
  'Nations League': '歐國聯', 'Premier League': '英超',
  'Club World Cup': '世界冠軍球會盃', 'Carabao Cup': '聯賽盃',
  'La Liga': '西甲', 'Serie A': '意甲', 'Bundesliga': '德甲',
  'Ligue 1': '法甲', 'World Cup': '世界盃', 'FA Cup': '足總盃',
  UCL: '歐聯', UEFA: '歐洲足協',
};
export function preSubstituteNames(text: string): string {
  let out = text;
  const terms = Object.entries(PRE_SUB_TERMS).sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of terms) {
    out = out.replace(new RegExp(`\\b${escapeRegExp(en)}\\b`, 'gi'), zh);
  }
  const entries = Object.entries(ZH_NAMES_MAP).sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of entries) {
    out = out.replace(new RegExp(`\\b${escapeRegExp(en)}\\b`, 'gi'), zh);
  }
  for (const t of SEARCHABLE_TEAMS) {
    out = out.replace(new RegExp(`\\b${escapeRegExp(t.en)}\\b`, 'gi'), t.zh);
  }
  const shorts = Object.entries(PRE_SUB_SHORT).sort((a, b) => b[0].length - a[0].length);
  for (const [en, zh] of shorts) {
    out = out.replace(new RegExp(`\\b${escapeRegExp(en)}\\b`, 'gi'), zh);
  }
  return out;
}

// ── 翻譯（主：Google 免費端點；後備：MyMemory 免費 API；記憶體快取 24 小時）──
//    快取鍵包含版本號：修正 hkFix 詞表後要令舊翻譯失效、重新翻譯，
//    唔好令已譯錯的標題留喺快取 24 小時。
const TRANSLATE_CACHE_VERSION = 'hkfix-2026-12-11-v5';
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

// ── 只適用於「英文翻譯結果」的修正（唔用於中文來源）：
//    Google 將 "Champions League" 誤譯成「中超聯賽」、"UCL" 誤譯成
//    「倫敦大學學院」。中文來源的「中超聯賽」係真正的中超，唔可以改，
//    所以呢兩項只喺翻譯後修正，唔放入 hkFix 主表。──
const TRANSLATED_ONLY_FIXES: [string, string][] = [
  ['中超聯賽', '歐聯'],
  ['倫敦大學學院', '歐聯'],
];
export function fixTranslatedText(s: string): string {
  let out = hkFix(s);
  for (const [from, to] of TRANSLATED_ONLY_FIXES) {
    if (out.includes(from)) out = out.split(from).join(to);
  }
  return out;
}

export async function translateToZhHK(text: string): Promise<string | null> {
  const key = `${TRANSLATE_CACHE_VERSION}::${text}`;
  const hit = translateCache.get(key);
  if (hit && Date.now() - hit.at < TRANSLATE_TTL_MS) return hit.text;
  const out = (await translateGoogle(text)) ?? (await translateMyMemory(text));
  if (!out) return null;
  const fixed = fixTranslatedText(out);
  translateCache.set(key, { text: fixed, at: Date.now() });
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
      // 中文來源一樣要過 hkFix：Google 新聞聚合會帶入內地來源
      //（例如懂球帝標題的「梅西」），唔修正就會直接顯示內地用詞。
      if (n.lang === 'zh') {
        return {
          ...n,
          title: hkFix(n.title),
          excerpt: hkFix(n.excerpt),
          summary: n.summary ? hkFix(n.summary) : n.summary,
          translated: false,
        } as NewsItem;
      }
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
