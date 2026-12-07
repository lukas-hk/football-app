import Link from 'next/link';
import type { Match } from '@/lib/football-api';
import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';

export default function MatchCard({ m }: { m: Match }) {
  const live = ['LIVE', 'IN_PLAY', 'PAUSED'].includes(m.status);
  return (
    <Link href={`/matches?id=${m.id}`} className="block rounded border bg-white p-3 shadow-sm">
      <div className="flex justify-between text-xs text-gray-500">
        <span>{m.competition.name}</span>
        <span className={live ? 'font-bold text-live' : ''}>{live ? `● 直播 ${m.minute ?? ''}` : m.status === 'FINISHED' ? '完場' : new Date(m.utcDate).toLocaleString('zh-HK')}</span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="flex flex-1 items-center gap-2"><TeamCrest src={m.homeTeam.crest} name={m.homeTeam.shortName ?? m.homeTeam.name} size={28} /><TeamName id={m.homeTeam.id} name={m.homeTeam.name} shortName={m.homeTeam.shortName} /></span>
        <b className="text-lg">{m.score.fullTime.home ?? '-'} : {m.score.fullTime.away ?? '-'}</b>
        <span className="flex flex-1 items-center justify-end gap-2"><TeamName id={m.awayTeam.id} name={m.awayTeam.name} shortName={m.awayTeam.shortName} /><TeamCrest src={m.awayTeam.crest} name={m.awayTeam.shortName ?? m.awayTeam.name} size={28} /></span>
      </div>
    </Link>
  );
}
