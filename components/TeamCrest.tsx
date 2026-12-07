'use client';
import { useState } from 'react';

// 球隊隊徽：用 football-data.org 的 crest 網址；載入失敗時自動隱藏，
// 呼叫處會顯示球隊名（不會出現爛圖示）。
export default function TeamCrest({ src, name, size = 28 }: { src?: string | null; name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${name} 隊徽`}
      width={size}
      height={size}
      loading="lazy"
      className="shrink-0 object-contain"
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );
}
