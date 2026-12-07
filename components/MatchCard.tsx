import type { Match } from '@/lib/football-api';
export default function MatchCard({ m }: { m: Match }) {
  const live = ['LIVE', 'IN_PLAY', 'PAUSED'].includes(m.status);
  return (
    <div className="rounded border bg-white p-3 shadow-sm">
      <div className="flex justify-between text-xs text-gray-500">
        <span>{m.competition.name}</span>
        <span className={live ? 'font-bold text-live' : ''}>{live ? `● 直播 ${m.minute ?? ''}` : m.status === 'FINISHED' ? '完場' : new Date(m.utcDate).toLocaleString('zh-HK')}</span>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span>{m.homeTeam.shortName ?? m.homeTeam.name}</span>
        <b className="text-lg">{m.score.fullTime.home ?? '-'} : {m.score.fullTime.away ?? '-'}</b>
        <span>{m.awayTeam.shortName ?? m.awayTeam.name}</span>
      </div>
    </div>
  );
}
