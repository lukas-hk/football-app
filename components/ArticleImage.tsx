'use client';

import { useState } from 'react';

// 原文圖片（hotlink 原出版商連結）：載入失敗時自動隱藏，絕不顯示破圖圖示。
// 用原生 <img> 而非 next/image，因為新聞圖片來自任意來源，無法預先列入 remotePatterns。
export default function ArticleImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt || ''}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
