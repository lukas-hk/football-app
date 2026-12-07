# 球神 App

球神 — 香港繁體足球資訊 App，懂球帝風格：首頁新聞、即時賽事、聯賽積分榜、球隊、球員。
**不含任何賠率、博彩或賭博內容。**

技術：Next.js 14（App Router、TypeScript）+ Tailwind CSS + Supabase（Auth + Postgres）
數據：football-data.org 免費 API（伺服器端呼叫，金鑰不經瀏覽器）

## 功能

- 首頁：新聞頻道（頭條 / 轉會 / 深度）、今日重要賽事、熱門聯賽捷徑
- 比賽中心：按日期睇賽程 / 賽果，撳入單場詳情（`/matches`）
- 即時：每 12 秒自動輪詢 `/api/live`，入波 / 完場即更新，無需重新載入
- 數據中心：積分榜 / 射手榜 / 助攻榜（`/data`）
- 聯賽：英超、西甲、意甲、德甲、法甲、歐聯、世界盃、港超聯；積分榜隨賽果即時重計（見 `lib/standings.ts`，勝 3 / 和 1 / 負 0）
- 球隊：英超 20 隊 + 熱門球隊選擇器、陣容、教練、主場（`/teams?id=57`）
- 球員：英超全部球員名錄（按球隊分組 + 搜尋框）、懂球帝式詳情頁（藍色頭卡、分頁）（`/players`）
- 圈子：按球會 / 聯賽分類的討論區（現階段為示範帖，見 `supabase/circle-posts.sql`）
- 搜尋：頂部搜尋框，搜球隊（中 / 英文）同精選球星（香港馬會式譯音 / 英文）
- 註冊 / 登入：Supabase Auth（電郵 + 密碼），登入後可收藏球隊 / 球員、儲存新聞（`/profile`）

## 注意：港超聯

football-data.org 免費版**不覆蓋港超聯**。港超頁現時會顯示提示 + 示範榜。
正式做法：接港超官方數據、或香港足總公開賽程 / 賽果，寫入 Supabase 後由 `/api/standings?code=HKPL` 回傳同一格式即可。

## 1. 取得 football-data.org API 金鑰（免費）

1. 去 https://www.football-data.org/client/register 註冊
2. 電郵確認後，在 Dashboard 複製 API Token
3. 免費版限制：每分鐘 10 個請求 — 本專案即時頁每 12 秒請求一次（每分鐘 5 次），在限制內

## 2. 開 Supabase Project（免費）

1. 去 https://supabase.com/dashboard → New Project
2. 記低 Project URL 及 Anon Key（Settings → API）
4. Dashboard → SQL Editor，貼上並執行 `supabase/schema.sql`（建 profiles / favourites / saved_news + RLS）
   - 圈子發帖功能需另外執行 `supabase/circle-posts.sql`（建 circle_posts + RLS）
4. Authentication → Providers → Email，確認 Email 登入已開啟

## 3. 本機運行

```bash
cp .env.example .env.local
# 填入 NEXT_PUBLIC_SUPABASE_URL、NEXT_PUBLIC_SUPABASE_ANON_KEY、
# SUPABASE_SERVICE_ROLE_KEY、FOOTBALL_DATA_API_KEY
npm install
npm run dev
# 開 http://localhost:3000
```

## 4. 部署到 Vercel（公開俾其他人用）

1. 把此資料夾推上 GitHub（切勿上傳 `.env.local`）
2. 去 https://vercel.com → Add New Project → 選擇此 repo
3. 在 Environment Variables 加入上述 4 個變數（與 `.env.local` 相同）
4. Deploy — 完成後會得到公開網址，任何人都可開嚟用、註冊、登入
5. Supabase → Authentication → URL Configuration，把 Vercel 網址加入 Site URL / Redirect URLs

## 檔案結構

```
app/            首頁、比賽中心、即時、數據中心、聯賽、球隊、球員、新聞、圈子、註冊/登入、我的帳號
app/api/        /api/live、/api/standings、/api/matches（伺服器端代理 football-data.org）
components/     Nav、BottomNav、SearchBox、MatchCard、StandingsTable、TeamPicker、TeamName、TeamCrest、PlayerAvatar、PlayerDirectorySearch
lib/            football-api.ts、standings.ts（即時重計）、leagues.ts、teams.ts、team-names.ts（球隊中文名）、
                player-names.ts（球員馬會譯音）、star-players.ts（精選球星數據）、scorers.ts（精選射手/助攻榜）、
                supabase-client/server/admin.ts、sample-data.ts（已標示示範資料）
supabase/       schema.sql、circle-posts.sql
docs/           dongqiudi-roadmap.md（懂球帝化路線圖）
```

## 免責

- 賽果、積分榜以 football-data.org / 官方來源為準；示範資料已在介面明確標示
- 本專案不提供賠率、投注或任何博彩功能
