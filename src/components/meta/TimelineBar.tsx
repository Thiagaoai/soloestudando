"use client";
import { ERAS } from "@/data/eras";
import { fmtYear } from "@/lib/data";

/** Barra das eras (escala por era, não linear) com marcador no ano indicado. */
export function TimelineBar({ year, range }: { year?: number; range?: [number, number] }) {
  const n = ERAS.length;
  const pos = (y: number) => {
    const i = ERAS.findIndex((e) => y >= e.de && y <= e.ate);
    const k = i < 0 ? (y < ERAS[0].de ? 0 : n - 1) : i;
    const e = ERAS[k];
    const frac = Math.min(1, Math.max(0, (y - e.de) / Math.max(1, e.ate - e.de)));
    return ((k + frac) / n) * 100;
  };
  const y = year ?? (range ? Math.round((range[0] + range[1]) / 2) : undefined);
  return (
    <div>
      <div className="relative flex h-7 overflow-hidden rounded">
        {ERAS.map((e) => (
          <div key={e.id} className="flex-1 border-r border-white/40 last:border-r-0" style={{ background: e.cor }} title={`${e.nome} (${fmtYear(e.de)} – ${fmtYear(e.ate)})`} />
        ))}
        {y !== undefined && (
          <div className="absolute top-0 h-full w-0.5 bg-black shadow-[0_0_0_2px_white]" style={{ left: `${pos(y)}%` }} title={fmtYear(y)} />
        )}
      </div>
      <div className="mt-0.5 flex text-[9px] leading-tight text-muted">
        {ERAS.map((e) => (
          <div key={e.id} className="flex-1 truncate px-0.5" title={e.nome}>
            {e.nome}
          </div>
        ))}
      </div>
    </div>
  );
}
