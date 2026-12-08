import Link from 'next/link';
import { fetchNews, type NewsItem } from '@/lib/news';
import { hkDateTime } from '@/lib/time';
import SectionTitle from '@/components/SectionTitle';
import ArticleImage from '@/components/ArticleImage';

// 新聞頁：真新聞（體路原文；BBC / ESPN 翻譯成香港繁體，附英文原文）。
// 全部來源失敗時顯示「暫時未能取得即時新聞」，絕不以示範資料充當真新聞。
// 首則為 16:8 大圖卡，其餘左文右圖（縮圖 104×68px）；無圖維持純文字卡，絕不補假圖。
function NewsCard({ n, big }: { n: NewsItem; big?: boolean }) {
  return (
    <article className={`rounded-xl bg-white p-4 shadow-sm ${big ? 'border-l-4 border-primary' : ''}`}>
      <Link href={`/news/${n.id}`} className="block">
        {big && n.image && (
          <ArticleImage src={n.image} alt={n.title} className="mb-3 aspect-[16/8] w-full rounded-lg object-cover" />
        )}
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-primary">{n.source}</span>
            <h3 className={`mt-1 font-extrabold text-ink ${big ? 'text-lg leading-snug' : 'leading-snug'}`}>{n.title}</h3>
            {n.translated && n.originalTitle && (
              <p className="mt-1 text-xs text-muted">原文：{n.originalTitle}</p>
            )}
            {!n.translated && n.originalTitle && n.originalTitle !== n.title && (
              <p className="mt-1 text-xs text-muted">原文：{n.originalTitle}</p>
            )}
            {n.excerpt && <p className="mt-2 text-sm text-gray-600">{n.excerpt}</p>}
            <p className="mt-2 text-xs text-muted">香港時間 {hkDateTime(n.pubDate)} · 撳入內文 →</p>
          </div>
          {!big && n.image && (
            <ArticleImage src={n.image} alt={n.title} className="h-[68px] w-[104px] shrink-0 rounded-lg object-cover" />
          )}
        </div>
      </Link>
    </article>
  );
}

const PAGE_SIZE = 15;

export default async function NewsPage({ searchParams }: { searchParams: { page?: string } }) {
  let items: NewsItem[] = [];
  let error = '';
  try {
    items = await fetchNews();
  } catch (e: any) {
    error = e.message;
  }
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = Math.min(Math.max(Number(searchParams.page ?? 1) || 1, 1), totalPages);
  const pageItems = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <div className="space-y-3">
      <SectionTitle>足球新聞</SectionTitle>
      <p className="text-xs text-muted">真新聞：體路原文顯示；BBC 體育 / ESPN 翻譯成香港繁體中文，附英文原文及來源連結。每 8 分鐘更新一次。</p>
      {error && <p className="rounded-xl bg-amber-100 p-4 text-sm">未能載入新聞：{error}</p>}
      {!error && items.length === 0 && (
        <p className="rounded-xl bg-white p-4 text-sm text-gray-500 shadow-sm">
          暫時未能取得即時新聞（各新聞來源暫時未能連接），請稍後再試。
        </p>
      )}
      {pageItems.length > 0 && (
        <>
          <p className="text-xs text-muted">共 {items.length} 則新聞 · 第 {page} / {totalPages} 頁</p>
          <div className="space-y-2">
            {page === 1 && <NewsCard n={pageItems[0]} big />}
            {(page === 1 ? pageItems.slice(1) : pageItems).map((n) => (
              <NewsCard key={n.link} n={n} />
            ))}
          </div>
          <div className="flex items-center justify-between pt-1">
            {page > 1 ? (
              <Link href={`/news?page=${page - 1}`} className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-primary shadow-sm">← 上一頁</Link>
            ) : (
              <span />
            )}
            {page < totalPages ? (
              <Link href={`/news?page=${page + 1}`} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white shadow-sm">下一頁 →</Link>
            ) : (
              <span className="text-xs text-muted">已經係最後一頁</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
