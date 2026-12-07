'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase-client';
// 註冊 / 登入：Supabase Auth（電郵 + 密碼）。成功後自動建立 profile（見 supabase/schema.sql）。
export default function AuthPage() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login'); const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg('');
    const supabase = createClient();
    const { error } = mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setMsg(error ? `錯誤：${error.message}` : mode === 'signup' ? '註冊成功！請檢查電郵確認帳號。' : '登入成功！');
  }
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 rounded bg-white p-4 shadow-sm">
      <h1 className="text-xl font-bold">{mode === 'login' ? '登入' : '註冊帳號'}</h1>
      <input className="w-full rounded border p-2" type="email" required placeholder="電郵" value={email} onChange={e => setEmail(e.target.value)} />
      <input className="w-full rounded border p-2" type="password" required minLength={6} placeholder="密碼（最少 6 位）" value={password} onChange={e => setPassword(e.target.value)} />
      <button className="w-full rounded bg-primary py-2 font-bold text-white">{mode === 'login' ? '登入' : '註冊'}</button>
      <button type="button" className="w-full text-sm text-primary" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? '未有帳號？按此註冊' : '已有帳號？按此登入'}</button>
      {msg && <p className="text-sm">{msg}</p>}
    </form>
  );
}
