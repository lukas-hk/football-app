import TeamCrest from '@/components/TeamCrest';
import TeamName from '@/components/TeamName';
import FavStar from '@/components/FavStar';

export type Row = { team: string; played: number; won: number; drawn: number; lost: number; gf: number; ga: number; gd: number; points: number; crest?: string | null; teamId?: number | null; shortName?: string | null };

// 積分榜（Muse 託管版設計）：白色圓角卡、排名分區底色、積分最粗、
// 關注星金色、窄屏隱藏部分欄位、積分變動行閃一下。
// 前 4 名淺藍底（歐聯區）、尾 3 名淺紅底（降班區），左緣按分區着色。
export default function StandingsTable({ rows, note, flashIds }: { rows: Row[]; note?: string; flashIds?: Set<string> }) {
  const total = rows.length;
  return (
    <div>
      {note && <p className="mb-2 text-xs text-amber-700">{note}</p>}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-divider text-left text-muted">
              <th className="p-2 pl-3">#</th>
              <th>球隊</th>
              <th className="tnum text-center">賽</th>
              <th className="tnum hidden text-center min-[420px]:table-cell">勝</th>
              <th className="tnum hidden text-center min-[420px]:table-cell">和</th>
              <th className="tnum hidden text-center min-[420px]:table-cell">負</th>
              <th className="tnum hidden text-center min-[520px]:table-cell">入球</th>
              <th className="tnum text-center">得失球</th>
              <th className="tnum pr-3 text-center">積分</th>
              <th className="w-7" aria-label="關注" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const rank = i + 1;
              const zone = rank <= 4 ? 'top' : rank > total - 3 ? 'bottom' : 'mid';
              const rankBg = zone === 'top' ? 'bg-sky-100 text-sky-800' : zone === 'bottom' ? 'bg-red-100 text-red-800' : '';
              const edgeBg = zone === 'top' ? 'bg-sky-500' : zone === 'bottom' ? 'bg-live' : 'bg-transparent';
              const flash = flashIds?.has(r.team);
              return (
                <tr key={r.team} className={`border-b border-divider last:border-b-0 ${flash ? 'row-flash' : ''}`}>
                  <td className="relative p-2 pl-3">
                    <span className={`absolute left-0 top-0 h-full w-1 ${edgeBg}`} aria-hidden />
                    <span className={`tnum inline-flex h-6 w-6 items-center justify-center rounded font-bold ${rankBg}`}>{rank}</span>
                  </td>
                  <td>
                    <span className="flex min-w-0 items-center gap-2 py-1.5">
                      <TeamCrest src={r.crest} name={r.team} size={22} />
                      <span className="min-w-0 text-[13px] leading-tight sm:text-sm">
                        <TeamName id={r.teamId ?? null} name={r.team} shortName={r.shortName ?? null} />
                      </span>
                    </span>
                  </td>
                  <td className="tnum text-center">{r.played}</td>
                  <td className="tnum hidden text-center min-[420px]:table-cell">{r.won}</td>
                  <td className="tnum hidden text-center min-[420px]:table-cell">{r.drawn}</td>
                  <td className="tnum hidden text-center min-[420px]:table-cell">{r.lost}</td>
                  <td className="tnum hidden text-center min-[520px]:table-cell">{r.gf}:{r.ga}</td>
                  <td className="tnum text-center">{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
                  <td className="tnum pr-3 text-center text-base font-extrabold text-ink">{r.points}</td>
                  <td className="pr-2">
                    <FavStar teamId={r.teamId} teamName={r.team} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
