import Link from 'next/link';
import { getMatchesByDate, getMatch, getTeamRecentMatches, getHeadToHead } from '@/lib/football-api';
import { hkDate, hkDateTime, hkToday } from '@/lib/time';
import { competitionZh } from '@/lib/leagues';
import { zhName } from '@/lib/player-names';
import MatchCard from '@/components/MatchCard';
import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';

// 比賽中心（懂球帝式）：按日期睇賽程 / 賽果，撳入單場詳情。
// ?date=YYYY-MM-DD（預設今日，香港時間）；?id=賽事編號 → 單場詳情。
// 所有時間一律香港時間（Asia/Hong_Kong）。

/** 賽事狀態中文（API 原文狀態唔直接顯示畀用戶）。 */
const STATUS_ZH: Record<string, string> = {
  FINISHED: '完場', TIMED: '未開賽', SCHEDULED: '未開賽', POSTPONED: '延期',
  CANCELLED: '取消', SUSPENDED: '腰斬', AWARDED: '判勝',
  LIVE: '直播', IN_PLAY: '直播', PAUSED: '半場休息',
};
function statusLabel(s: string): string {
  return STATUS_ZH[s] ?? s;
}

/** 事件球員名：香港中文名為主（馬會譯音），英文原名細灰字於旁；有編號可撳入球員詳情。
 * 無中文對照就顯示英文原名，絕不憑空翻譯。 */
function EventPlayer({ player }: { player: any }) {
  const en = player?.name ?? '—';
  const zh = player?.name ? zhName(player.name) : null;
  const inner = (
    <>
      <span className="font-medium">{zh ?? en}</span>
      {zh && <span className="ml-1 text-xs font-normal text-gray-400">{en}</span>}
    </>
  );
  return player?.id ? (
    <Link href={`/players?id=${player.id}`} className="hover:underline">{inner}</Link>
  ) : (
    <span>{inner}</span>
  );
}

/** 黃紅牌中文標籤（YELLOW_RED = 兩黃一紅）。 */
function cardLabel(card?: string): string {
  return card === 'RED' ? '紅牌' : card === 'YELLOW_RED' ? '兩黃一紅' : '黃牌';
}

/** 近 5 場：由該隊角度計勝 / 和 / 負。 */
function formLetter(r: any, teamId: number): '勝' | '和' | '負' {
  const home = r.homeTeam?.id === teamId;
  const hs = r.score?.fullTime?.home ?? 0;
  const as = r.score?.fullTime?.away ?? 0;
  const mine = home ? hs : as;
  const theirs = home ? as : hs;
  return mine > theirs ? '勝' : mine === theirs ? '和' : '負';
}
function formDotClass(letter: string): string {
  return letter === '勝' ? 'bg-primary' : letter === '和' ? 'bg-gray-400' : 'bg-live';
}
/** 月 / 日（香港時間），例：12/6 */
function hkMD(d: string): string {
  return new Date(d).toLocaleDateString('zh-HK', { timeZone: 'Asia/Hong_Kong', month: 'numeric', day: 'numeric' });
}
/** 聯賽代碼 → 中文名（搵唔到就回傳 null，由呼叫處決定顯示英文名定代碼，唔編造）。 */
function leagueZh(code?: string | null): string | null {
  const zh = competitionZh(code, null);
  return zh === (code ?? '其他賽事') ? null : zh;
}

// 賽前分析：球隊近 5 場（勝 / 和 / 負圓點 + 近況總結 + 逐場賽果，撳入嗰場詳情）。
// 總結（勝和負、入球、失球、零封）全部由同一批近 5 場賽果即場計出，唔另取數據、唔估算。
function TeamForm({ team, recent }: { team: any; recent: any[] }) {
  const form = recent.map((r) => formLetter(r, team?.id));
  let wins = 0, draws = 0, losses = 0, goalsFor = 0, goalsAgainst = 0, cleanSheets = 0;
  for (const r of recent) {
    const home = r.homeTeam?.id === team?.id;
    const mine = (home ? r.score?.fullTime?.home : r.score?.fullTime?.away) ?? 0;
    const theirs = (home ? r.score?.fullTime?.away : r.score?.fullTime?.home) ?? 0;
    goalsFor += mine; goalsAgainst += theirs;
    if (theirs === 0) cleanSheets++;
    if (mine > theirs) wins++; else if (mine === theirs) draws++; else losses++;
  }
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <TeamCrest src={team?.crest} name={team?.name ?? ''} size={24} />
        <span className="font-bold"><TeamName id={team?.id} name={team?.name} shortName={team?.shortName} link /></span>
        <span className="flex gap-1" title="近 5 場：勝 / 和 / 負（左至右由新到舊）">
          {form.map((f, i) => (
            <span key={i} className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white ${formDotClass(f)}`}>{f}</span>
          ))}
        </span>
      </div>
      {recent.length === 0 ? (
        <p className="text-sm text-gray-500">近 5 場：未有數據</p>
      ) : (
        <>
        <p className="mb-2 text-xs text-gray-500">
          近 {recent.length} 場：<b className="text-primary">{wins} 勝</b> {draws} 和 <b className="text-live">{losses} 負</b>
          {' · '}入 <span className="tnum font-bold">{goalsFor}</span> 失 <span className="tnum font-bold">{goalsAgainst}</span>
          {' · '}零封 {cleanSheets} 場
        </p>
        <ul className="space-y-1.5 text-sm">
          {recent.map((r: any) => {
            const opp = r.homeTeam?.id === team?.id ? r.awayTeam : r.homeTeam;
            const homeGame = r.homeTeam?.id === team?.id;
            const letter = formLetter(r, team?.id);
            return (
              <li key={r.id}>
                <Link href={`/matches?id=${r.id}`} className="flex items-center gap-2 hover:underline">
                  <span className="w-9 shrink-0 text-xs text-gray-500">{hkMD(r.utcDate)}</span>
                  <span className="w-14 shrink-0 truncate text-xs text-gray-500">{leagueZh(r.competition?.code) ?? r.competition?.code ?? ''}</span>
                  <span className="w-3 shrink-0 text-center text-xs text-gray-500">{homeGame ? '主' : '客'}</span>
                  <span className="min-w-0 flex-1 truncate"><TeamName id={opp?.id} name={opp?.name} shortName={opp?.shortName} /></span>
                  <span className="tnum shrink-0 font-bold">{r.score?.fullTime?.home}:{r.score?.fullTime?.away}</span>
                  <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${formDotClass(letter)}`}>{letter}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        </>
      )}
    </div>
  );
}

// 對賽往績：兩隊近 1 年最近 5 次對賽（最新先排），附勝 / 和 / 負總結。
function HeadToHead({ homeTeam, awayTeam, h2h }: { homeTeam: any; awayTeam: any; h2h: any[] }) {
  const homeId = homeTeam?.id;
  let homeWins = 0, draws = 0, awayWins = 0;
  for (const r of h2h) {
    const hs = r.score?.fullTime?.home ?? 0;
    const as = r.score?.fullTime?.away ?? 0;
    const homeWon = r.homeTeam?.id === homeId ? hs > as : as > hs;
    if (hs === as) draws++;
    else if (homeWon) homeWins++;
    else awayWins++;
  }
  return (
    <div className="mt-4 border-t pt-4">
      <h3 className="mb-1 font-bold">對賽往績 · 近 5 次</h3>
      <p className="mb-2 text-xs text-gray-500">只列近 1 年內已完場對賽，數據來自 football-data.org。</p>
      {h2h.length === 0 ? (
        <p className="text-sm text-gray-500">近 1 年未有對賽紀錄</p>
      ) : (
        <>
          <p className="mb-2 text-sm">
            <TeamName id={homeTeam?.id} name={homeTeam?.name} shortName={homeTeam?.shortName} /> <b>{homeWins} 勝</b> · {draws} 和 · <b>{awayWins} 勝</b> <TeamName id={awayTeam?.id} name={awayTeam?.name} shortName={awayTeam?.shortName} />
          </p>
          <ul className="space-y-1.5 text-sm">
            {h2h.map((r: any) => (
              <li key={r.id}>
                <Link href={`/matches?id=${r.id}`} className="flex items-center gap-2 hover:underline">
                  <span className="w-9 shrink-0 text-xs text-gray-500">{hkMD(r.utcDate)}</span>
                  <span className="w-14 shrink-0 truncate text-xs text-gray-500">{leagueZh(r.competition?.code) ?? r.competition?.code ?? ''}</span>
                  <span className="min-w-0 flex-1 truncate"><TeamName id={r.homeTeam?.id} name={r.homeTeam?.name} shortName={r.homeTeam?.shortName} /></span>
                  <span className="tnum shrink-0 font-bold">{r.score?.fullTime?.home}:{r.score?.fullTime?.away}</span>
                  <span className="min-w-0 flex-1 truncate text-right"><TeamName id={r.awayTeam?.id} name={r.awayTeam?.name} shortName={r.awayTeam?.shortName} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default async function MatchesPage({ searchParams }: { searchParams: { date?: string; id?: string } }) {
  // 單場詳情
  if (searchParams.id) {
    try {
      const m: any = await getMatch(Number(searchParams.id));
      const live = ['LIVE', 'IN_PLAY', 'PAUSED'].includes(m.status);
      const unstarted = ['TIMED', 'SCHEDULED'].includes(m.status);
      // 賽前分析：兩隊近 5 場 + 對賽往績（各自獨立取數，一方失敗只顯示「未有數據」，唔影響其他）
      const [homeFormRes, awayFormRes, h2hRes] = await Promise.allSettled([
        getTeamRecentMatches(m.homeTeam?.id),
        getTeamRecentMatches(m.awayTeam?.id),
        getHeadToHead(m.homeTeam?.id, m.awayTeam?.id),
      ]);
      const homeRecent = homeFormRes.status === 'fulfilled' ? homeFormRes.value : [];
      const awayRecent = awayFormRes.status === 'fulfilled' ? awayFormRes.value : [];
      const h2h = h2hRes.status === 'fulfilled' ? h2hRes.value : [];
      return (
        <div className="space-y-4">
          <Link href="/matches" className="text-sm text-primary">← 返回比賽中心</Link>
          <div className="rounded bg-white p-4 text-center shadow-sm">
            <p className="text-xs text-gray-500">{leagueZh(m.competition?.code) ?? m.competition?.name} · 香港時間 {hkDateTime(m.utcDate)}</p>
            <div className="mt-3 flex items-center justify-center gap-4">
              <span className="flex flex-col items-center gap-1"><TeamCrest src={m.homeTeam?.crest} name={m.homeTeam?.name ?? ''} size={48} /><TeamName id={m.homeTeam?.id} name={m.homeTeam?.name} shortName={m.homeTeam?.shortName} /></span>
              {/* 未開賽唔顯示 0:0（免費數據源有時會帶預設 0:0），只顯示 - : - */}
              <b className="text-3xl">{unstarted ? '- : -' : `${m.score?.fullTime?.home ?? '-'} : ${m.score?.fullTime?.away ?? '-'}`}</b>
              <span className="flex flex-col items-center gap-1"><TeamCrest src={m.awayTeam?.crest} name={m.awayTeam?.name ?? ''} size={48} /><TeamName id={m.awayTeam?.id} name={m.awayTeam?.name} shortName={m.awayTeam?.shortName} /></span>
            </div>
            <p className="mt-3 text-sm font-bold text-live">{live ? `● 直播 ${m.minute ?? ''}` : statusLabel(m.status)}</p>
            {!unstarted && m.score?.halfTime?.home != null && m.score?.halfTime?.away != null && (
              <p className="mt-1 text-sm text-gray-500">半場 <span className="tnum font-bold">{m.score.halfTime.home} : {m.score.halfTime.away}</span></p>
            )}
            {m.venue && <p className="mt-1 text-sm text-gray-500">球場：{m.venue}</p>}
          </div>
          {/* 入球事件：免費數據源有提供時顯示（入球者、分鐘、助攻、十二碼 / 烏龍標示）；無數據時唔憑空填寫 */}
          {Array.isArray(m.goals) && m.goals.length > 0 && (
            <div className="rounded bg-white p-4 shadow-sm">
              <h2 className="mb-2 font-bold">入球</h2>
              <ul className="space-y-1.5 text-sm">
                {m.goals.map((g: any, i: number) => (
                  <li key={i} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="tnum w-10 shrink-0 font-bold text-live">{g.minute}&apos;</span>
                    <EventPlayer player={g.scorer} />
                    {g.assist?.name && <span className="text-gray-500">助攻：<EventPlayer player={g.assist} /></span>}
                    <span className="text-gray-500"><TeamName id={g.team?.id} name={g.team?.name} shortName={g.team?.shortName} /></span>
                    {g.score?.home != null && g.score?.away != null && (
                      <span className="tnum rounded bg-gray-100 px-1.5 text-xs font-bold">{g.score.home} : {g.score.away}</span>
                    )}
                    {g.type === 'PENALTY' && <span className="rounded bg-gray-100 px-1.5 text-xs">十二碼</span>}
                    {g.type === 'OWN_GOAL' && <span className="rounded bg-gray-100 px-1.5 text-xs">烏龍</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {Array.isArray(m.bookings) && m.bookings.length > 0 && (
            <div className="rounded bg-white p-4 shadow-sm">
              <h2 className="mb-2 font-bold">黃牌 / 紅牌</h2>
              <ul className="space-y-1.5 text-sm">
                {m.bookings.map((b: any, i: number) => (
                  <li key={i} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="tnum w-10 shrink-0 font-bold">{b.minute}&apos;</span>
                    <span className={`inline-block h-3 w-2.5 shrink-0 rounded-sm ${b.card === 'YELLOW' || !b.card ? 'bg-yellow-400' : 'bg-live'}`} />
                    <span className="text-xs font-bold">{cardLabel(b.card)}</span>
                    <EventPlayer player={b.player} />
                    <span className="text-gray-500"><TeamName id={b.team?.id} name={b.team?.name} shortName={b.team?.shortName} /></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* 換人事件：免費數據源有提供 substitutions 時先顯示（入 / 出球員中文名），無數據唔憑空填寫 */}
          {Array.isArray(m.substitutions) && m.substitutions.some((s: any) => s?.playerIn?.name || s?.playerOut?.name) && (
            <div className="rounded bg-white p-4 shadow-sm">
              <h2 className="mb-2 font-bold">換人</h2>
              <ul className="space-y-1.5 text-sm">
                {m.substitutions.filter((s: any) => s?.playerIn?.name || s?.playerOut?.name).map((s: any, i: number) => (
                  <li key={i} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="tnum w-10 shrink-0 font-bold">{s.minute}&apos;</span>
                    <span className="font-bold text-primary">入</span>
                    <EventPlayer player={s.playerIn} />
                    <span className="text-gray-400">⇄</span>
                    <span className="font-bold text-live">出</span>
                    <EventPlayer player={s.playerOut} />
                    <span className="text-gray-500"><TeamName id={s.team?.id} name={s.team?.name} shortName={s.team?.shortName} /></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* 賽前分析：兩隊近 5 場賽果（勝 / 和 / 負圓點由新到舊，撳入逐場詳情）+ 對賽往績 */}
          <div className="rounded bg-white p-4 shadow-sm">
            <h2 className="mb-1 font-bold">賽前分析 · 近 5 場</h2>
            <p className="mb-3 text-xs text-gray-500">只列 60 日內已完場賽事，數據來自 football-data.org；主 / 客以該場實際主客為準。</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <TeamForm team={m.homeTeam} recent={homeRecent} />
              <TeamForm team={m.awayTeam} recent={awayRecent} />
            </div>
            <HeadToHead homeTeam={m.homeTeam} awayTeam={m.awayTeam} h2h={h2h} />
          </div>
          <div className="rounded bg-white p-4 text-sm text-gray-500 shadow-sm">
            {(!m.goals || m.goals.length === 0) && (!m.substitutions || m.substitutions.length === 0) && '賽況數據（入球者、換人、統計等）未由免費數據源提供；現階段只顯示比分與球隊資料，詳細事件數據待接通更完整的數據源（見路線圖）。'}
            {((m.goals && m.goals.length > 0) || (m.substitutions && m.substitutions.length > 0)) && '以上事件資料來自 football-data.org；射門、控球等統計未由免費數據源提供。'}
          </div>
        </div>
      );
    } catch (e: any) {
      return <div className="space-y-4"><Link href="/matches" className="text-sm text-primary">← 返回比賽中心</Link><p className="rounded bg-amber-100 p-4 text-sm">未能載入賽事：{e.message}</p></div>;
    }
  }

  const date = searchParams.date ?? hkToday(0);
  const yesterday = hkToday(-1);
  const today = hkToday(0);
  const tomorrow = hkToday(1);
  let matches: any[] = [];
  let error = '';
  try { matches = await getMatchesByDate(date); } catch (e: any) { error = e.message; }
  const groups = new Map<string, any[]>();
  for (const m of matches) {
    const key = competitionZh(m.competition?.code, m.competition?.name);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(m);
  }
  const label = new Date(`${date}T00:00:00+08:00`).toLocaleDateString('zh-HK', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">比賽中心 <span className="text-sm font-normal text-gray-500">香港時間</span></h1>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/matches?date=${yesterday}`} className="rounded bg-white px-3 py-1 text-sm shadow-sm">昨日</Link>
        <Link href={`/matches?date=${today}`} className={`rounded px-3 py-1 text-sm shadow-sm ${date === today ? 'bg-primary text-white' : 'bg-white'}`}>今日</Link>
        <Link href={`/matches?date=${tomorrow}`} className="rounded bg-white px-3 py-1 text-sm shadow-sm">明日</Link>
        <form action="/matches" method="get" className="flex items-center gap-2">
          <input type="date" name="date" defaultValue={date} className="rounded border px-2 py-1 text-sm" />
          <button className="rounded bg-primary px-3 py-1 text-sm text-white">跳轉</button>
        </form>
      </div>
      <p className="text-sm text-gray-500">{label} · {matches.length} 場 · 香港時間</p>
      {error && <p className="rounded bg-amber-100 p-4 text-sm">未能載入賽程：{error}（請檢查 API 金鑰或稍後再試）</p>}
      {!error && matches.length === 0 && <p className="rounded bg-white p-4">呢日暫無賽事（免費版只覆蓋主要聯賽）。</p>}
      {Array.from(groups.entries()).map(([league, list]) => (
        <section key={league} className="space-y-2">
          <h2 className="font-bold">{league}</h2>
          {list.map((m: any) => <MatchCard key={m.id} m={m} />)}
        </section>
      ))}
    </div>
  );
}
