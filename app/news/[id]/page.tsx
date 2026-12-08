import Link from 'next/link';
import { fetchNews } from '@/lib/news';
import { fetchArticle } from '@/lib/article';
import { hkDateTime } from '@/lib/time';
import ArticleImage from '@/components/ArticleImage';

// 站內閱讀：撳新聞卡會入呢頁睇全文，唔會彈去原本網站。
// 正文由伺服器抓取原文抽出（英文翻譯成香港繁體）；
// 抓唔到 / 抽唔到（付費牆、403、純 JS 頁）就顯示友善提示 + 原文連結，絕不虛構內文。
export const dynamic = 'force-dynamic';

export default async function ArticlePage({ params }: { params: { id: string } }) {
  let item = null as Awaited<ReturnType<typeof fetchNews>>[number] | null;
  try {
    const items = await fetchNews();
    item = items.find((n) => n.id === params.id) ?? null;
  } catch {
    item = null;
  }

  if (!item) {
    return (
      <div className="space-y-3">
        <p className="text-sm"><Link href="/news" className="font-bold text-primary">← 返回新聞</Link></p>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <h1 className="text-lg font-extrabold text-ink">搵唔到呢篇新聞</h1>
          <p className="mt-2 text-sm text-gray-600">呢篇新聞可能已經被新聞來源更新或下架，請返回新聞列表睇其他新聞。</p>
        </div>
      </div>
    );
  }

  let article = null as Awaited<ReturnType<typeof fetchArticle>>;
  try {
    article = await fetchArticle(item);
  } catch {
    article = null;
  }

  if (!article || article.paragraphs.length === 0) {
    return (
      <div className="space-y-3">
        <p className="text-sm"><Link href="/news" className="font-bold text-primary">← 返回新聞</Link></p>
        <article className="rounded-xl bg-white p-4 shadow-sm">
          <span className="text-xs font-bold text-primary">{item.source}</span>
          <h1 className="mt-1 text-lg font-extrabold leading-snug text-ink">{item.title}</h1>
          {item.originalTitle && item.originalTitle !== item.title && (
            <p className="mt-1 text-xs text-muted">原文：{item.originalTitle}</p>
          )}
          <p className="mt-2 text-xs text-muted">香港時間 {hkDateTime(item.pubDate)}</p>
          {item.image && (
            <figure className="mt-4">
              <ArticleImage src={item.image} alt={item.title} className="w-full rounded-xl object-cover" />
              <figcaption className="mt-1 text-xs text-muted">圖片：{item.source}</figcaption>
            </figure>
          )}
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-gray-600">
            呢篇文章未能喺 App 內開啟（原文網站可能設有付費牆或阻擋自動抓取），請撳下面連結去原文網站閱讀。
          </p>
          <p className="mt-4">
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="font-bold text-primary">
              閱讀原文：{item.source} →
            </a>
          </p>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm"><Link href="/news" className="font-bold text-primary">← 返回新聞</Link></p>
      <article className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
        <span className="text-xs font-bold text-primary">{article.source}</span>
        <h1 className="mt-1 text-xl font-extrabold leading-snug text-ink">{article.title}</h1>
        {article.originalTitle && article.originalTitle !== article.title && (
          <p className="mt-1 text-xs text-muted">原文標題：{article.originalTitle}</p>
        )}
        <p className="mt-2 border-b border-gray-100 pb-3 text-xs text-muted">
          香港時間 {hkDateTime(article.pubDate)}
          {article.translated ? ' · 已翻譯成香港繁體中文' : ' · 原文'}
        </p>
        {article.excerptOnly && (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-gray-600">
            原文網站未能喺 App 內抓取全文（例如 Google 新聞轉向連結或付費牆），以下係新聞摘要，想睇全文請撳下面「閱讀原文」。
          </p>
        )}
        {article.images[0] && (
          <figure className="mt-4">
            <ArticleImage
              src={article.images[0].url}
              alt={article.images[0].alt || article.title}
              className="w-full rounded-xl object-cover"
            />
            <figcaption className="mt-1 text-xs text-muted">圖片：{article.source}</figcaption>
          </figure>
        )}
        <div className="mt-4 space-y-4">
          {article.paragraphs.map((p, i) => (
            <div key={i}>
              <p className="text-[15px] leading-relaxed text-ink">{p}</p>
              {article.images[1] && i === Math.floor(article.paragraphs.length / 2) && (
                <figure className="mt-4">
                  <ArticleImage
                    src={article.images[1].url}
                    alt={article.images[1].alt || article.title}
                    className="w-full rounded-xl object-cover"
                  />
                  <figcaption className="mt-1 text-xs text-muted">圖片：{article.source}</figcaption>
                </figure>
              )}
            </div>
          ))}
        </div>
        <div className="mt-6 border-t border-gray-100 pt-4 text-sm text-muted">
          <p>本文內容版權屬 {article.source} 所有，翻譯僅供閱讀參考。</p>
          <p className="mt-2">
            <a href={article.link} target="_blank" rel="noopener noreferrer" className="font-bold text-primary">
              閱讀原文：{article.source} →
            </a>
          </p>
        </div>
      </article>
    </div>
  );
}
