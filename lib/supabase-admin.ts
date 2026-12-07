import { createClient } from '@supabase/supabase-js';
// 只在伺服器端 API Route / Server Action 使用。切勿在瀏覽器 import 此檔案。
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
