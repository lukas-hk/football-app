import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
// 伺服器端 client（讀取登入狀態用）。管理員操作才用 Service Role，見 lib/supabase-admin.ts
export function createServerSupabase() {
  const store = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get(name: string) { return store.get(name)?.value; } } }
  );
}
