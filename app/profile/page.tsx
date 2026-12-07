'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase-client';
// 我的收藏：登入後讀取 Supabase favourites / saved_news
export default function ProfilePage() {
  const [email, setEmail] = useState(''); const [favs, setFavs] = useState<any[]>([]); const [saved, setSaved] = useState<any[]>([]);
  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return; setEmail(user.email ?? '');
      const f = await supabase.from('favourites').select('*').eq('user_id', user.id);
      const s = await supabase.from('saved_news').select('*').eq('user_id', user.id);
      setFavs(f.data ?? []); setSaved(s.data ?? []);
    })();
  }, []);
  if (!email) return <p className="rounded bg-white p-4">請先<a className="text-primary underline" href="/auth">登入</a>。</p>;
  return (<div className="space-y-4"><h1 className="text-xl font-bold">我的帳號</h1><p className="text-sm">{email}</p><h2 className="font-bold">我的收藏球隊 / 球員</h2>{favs.length ? favs.map(f => <p key={f.id} className="rounded bg-white p-2">{f.ref_name}（{f.kind}）</p>) : <p className="text-sm text-gray-500">暫無收藏。</p>}<h2 className="font-bold">已儲存新聞</h2>{saved.length ? saved.map(s => <p key={s.id} className="rounded bg-white p-2">{s.title}</p>) : <p className="text-sm text-gray-500">暫無儲存新聞。</p>}</div>);
}
