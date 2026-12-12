import Link from 'next/link';
import type { Match } from '@/lib/football-api';
import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';
import { hkDateTime } from '@/lib/time';
import { competitionZh } from '@/lib/leagues';

// 近況點：勝綠 / 和灰 / 負紅（由積分榜 form 欄攞，例 "W,W,D,L,W"）；
// 無數據時唔顯示，絕不憑空填寫。
function FormDots({ form, align }: { form?: string | null; align: 'left' | 'right' }) {
  if (!form) return null;
  const items = form.split(',').map((s) => s.trim()).filter(Boolean).slice(-5);
  if (items.length === 0) return null;
  return (
    <span className={`flex gap-1 ${align === 'right' ? 'justify-end' : ''}`} title="近 5 場：勝 / 和 / 負">
      {items.map((f, i) => {
        const label = f === 'W' ? '勝' : f === 'D' ? '和' : f === 'L' ? '負' : f;
        const bg = f === 'W' ? 'bg-primary' : f === 'D' ? 'bg-gray-400' : f === 'L' ? 'bg-live' : 'bg-gray-300';
        return (
          <span key={i} className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white ${bg}`}>
            {label}
          </span>
        );
      })}
    </span>
  );
}

export default function MatchCard({ m, homeForm, awayForm }: { m: Match; homeForm?: string | null; awayForm?: string | null }) {
  const live = ['LIVE', 'IN_PLAY', 'PAUSED'].includes(m.status);
  const homeScore = m.score.fullTime.home;
  const awayScore = m.score.fullTime.away;
  const homeWin = homeScore != null && awayScore != null && homeScore > awayScore;
  const awayWin = homeScore != null && awayScore != null && awayScore > homeScore;
  const minute = (m.minute ?? '').toString().replace(/[^0-9+]/g, '');
  return (
    <Link href={`/matches?id=${m.id}`} className="block rounded-xl bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span className="truncate">{competitionZh(m.competition.code, m.competition.name)}</span>
        <span className="shrink-0">
          {live ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-live px-2 py-0.5 font-bold text-white">
              <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-white" />
              {minute ? `${minute}'` : '直播中'}
            </span>
          ) : m.status === 'FINISHED' ? (
            <span className="font-bold text-ink">完場</span>
          ) : (
            <span>香港時間 {hkDateTime(m.utcDate)}</span>
          )}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        {/* 主隊：隊名唔截斷，窄屏縮細字、容許換行 */}
        <span className="flex min-w-0 flex-1 flex-col items-end gap-1 text-right">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className={`min-w-0 text-[13px] leading-tight sm:text-sm ${homeWin ? 'font-extrabold text-ink' : ''}`}>
              <TeamName id={m.homeTeam.id} name={m.homeTeam.name} shortName={m.homeTeam.shortName} />
            </span>
            <TeamCrest src={m.homeTeam.crest} name={m.homeTeam.shortName ?? m.homeTeam.name} size={22} />
          </span>
          <FormDots form={homeForm} align="right" />
        </span>
        {/* 比分 */}
        <b className={`tnum shrink-0 px-1 text-xl font-extrabold ${live ? 'text-live' : 'text-ink'}`}>
          {homeScore ?? '-'} : {awayScore ?? '-'}
        </b>
        {/* 作客 */}
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <span className="flex min-w-0 items-center gap-1.5">
            <TeamCrest src={m.awayTeam.crest} name={m.awayTeam.shortName ?? m.awayTeam.name} size={22} />
            <span className={`min-w-0 text-[13px] leading-tight sm:text-sm ${awayWin ? 'font-extrabold text-ink' : ''}`}>
              <TeamName id={m.awayTeam.id} name={m.awayTeam.name} shortName={m.awayTeam.shortName} />
            </span>
          </span>
          <FormDots form={awayForm} align="left" />
        </span>
      </div>
    </Link>
  );
}
