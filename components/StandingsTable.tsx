import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';

export type Row = { team: string; played: number; won: number; drawn: number; lost: number; gf: number; ga: number; gd: number; points: number; crest?: string | null; teamId?: number | null; shortName?: string | null };
export default function StandingsTable({ rows, note }: { rows: Row[]; note?: string }) {
  return (
    <div>
      {note && <p className="mb-2 text-xs text-amber-700">{note}</p>}
      <table className="w-full bg-white text-sm">
        <thead><tr className="border-b text-left text-gray-500"><th className="p-2">#</th><th>球隊</th><th>賽</th><th>勝</th><th>和</th><th>負</th><th>得失球</th><th>積分</th></tr></thead>
        <tbody>{rows.map((r, i) => (
          <tr key={r.team} className="border-b"><td className="p-2">{i + 1}</td><td><span className="flex items-center gap-2"><TeamCrest src={r.crest} name={r.team} size={22} /><TeamName id={r.teamId ?? null} name={r.team} shortName={r.shortName ?? null} /></span></td><td>{r.played}</td><td>{r.won}</td><td>{r.drawn}</td><td>{r.lost}</td><td>{r.gd > 0 ? `+${r.gd}` : r.gd}</td><td className="font-bold">{r.points}</td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}
