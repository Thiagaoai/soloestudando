// Resumo de cada Estudo do dia para a home e a agenda (lido no build a partir de public/data/devocional/*.json):
// título, passagem, duração e o versículo-foco no texto da Bíblia Livre.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DEV_INDEX, type Devocional } from "./devocional-data";

export type DevResumo = { date: string; titulo: string; tema: string; serie: string; rotulo: string; minutos: number; foco: { ref: string; texto: string } | null; musica: string | null };

export function devResumos(): DevResumo[] {
  return DEV_INDEX.map((x) => {
    const d = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data/devocional", `${x.date}.json`), "utf8")) as Devocional;
    const f = d.leitura.texto.find(([v]) => v === d.leitura.foco);
    const clean = (t: string) => t.replace(/[¶[\]]/g, "").replace(/\s+/g, " ").trim();
    return {
      date: d.date,
      titulo: d.titulo,
      tema: d.tema,
      serie: d.serie,
      rotulo: d.leitura.rotulo,
      minutos: d.minutos,
      foco: f ? { ref: d.leitura.rotulo.replace(/:[\d\-–, ]+$/, `:${f[0]}`), texto: clean(f[1]) } : null,
      musica: d.musica ? `${d.musica.titulo} — ${d.musica.artista}` : null,
    };
  });
}
