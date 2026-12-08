import { NextResponse } from 'next/server';
import { fetchNews, type NewsItem } from '@/lib/news';
import { fetchArticle } from '@/lib/article';

// GET /api/article?id=<news id> 或 ?url=<article url>
// 站內閱讀：伺服器抓取原文並抽出正文（英文翻譯成香港繁體），
// 抓唔到 / 抽唔到時回傳 ok:false + 原文連結作後備，絕不虛構內文。
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  const url = searchParams.get('url');

  let item: NewsItem | null = null;
  if (id) {
    try {
      const items = await fetchNews();
      item = items.find((n) => n.id === id) ?? null;
    } catch {
      item = null;
    }
    if (!item) {
      return NextResponse.json({ ok: false, error: '搵唔到呢篇新聞', link: null }, { status: 404 });
    }
  } else if (url) {
    try {
      const u = new URL(url);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('bad url');
      item = {
        id: '',
        title: '',
        originalTitle: null,
        translated: false,
        link: u.toString(),
        source: u.hostname.replace(/^www\./, ''),
        sourceEn: u.hostname.replace(/^www\./, ''),
        pubDate: new Date().toISOString(),
        excerpt: '',
      };
    } catch {
      return NextResponse.json({ ok: false, error: '連結無效', link: null }, { status: 400 });
    }
  } else {
    return NextResponse.json({ ok: false, error: '缺少 id 或 url', link: null }, { status: 400 });
  }

  try {
    const article = await fetchArticle(item);
    if (!article) {
      return NextResponse.json({ ok: false, error: '呢篇文章未能喺 App 內開啟', link: item.link, source: item.source });
    }
    return NextResponse.json({ ok: true, article });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? '未能開啟文章', link: item.link, source: item.source }, { status: 502 });
  }
}
