'use client';
import { useEffect } from 'react';

// 撳咗球隊 / 球員之後，自動碌去詳情區（#team-detail），
// 等用戶即刻見到詳情，唔使估下面有嘢。
export default function ScrollToDetail({ targetId = 'team-detail' }: { targetId?: string }) {
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [targetId]);
  return null;
}
