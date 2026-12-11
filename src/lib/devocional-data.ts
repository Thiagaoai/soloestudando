// Tipos e leitura dos estudos do dia (public/data/devocional/*.json, gerados por scripts/devocional/build.mjs).
import index from "../../public/data/devocional/index.json";

export type DevIndexItem = { date: string; titulo: string; ref: string; rotulo: string; serie: string };
export const DEV_INDEX = index as DevIndexItem[];

type Link = { ref: string; rotulo: string; href: string | null; texto: string };
export type Devocional = {
  date: string;
  serie: string;
  titulo: string;
  tema: string;
  minutos: number;
  leitura: {
    minutos: number; ref: string; rotulo: string; href: string; capitulo: string; foco: number; texto: [number, string][]; fontes: string[];
    segunda?: { ref: string; rotulo: string; href: string; texto: [number, string][] } | null;
  };
  ligacao?: { titulo: string; frase: string; de: Link; para: Link; votos: number; fonte: string } | null;
  palavra: {
    minutos: number; ref: string; rotulo: string; lingua: "hebraico" | "grego"; forma: string; transliteracaoForma: string; glosaInterlinear: string;
    lema: string; transliteracao: string; strong: string; strongDef: string | null; strongKjv: string | null; derivacao: string | null;
    bdb: string | null; abbottSmith: string | null; glosa: string; ocorrencias: number;
    morfologia: { codigo: string; resumo: string; partes: string[] }; sentido: string; outras: Link[]; href: string; fontes: string[];
  };
  contexto: {
    minutos: number; itens: { rotulo: string; texto: string; fonte: string }[];
    epoca: { nome: string; resumo: string; ano: number } | null; lugares: string[]; href: string; fontes: string[];
  };
  tradicao: {
    minutos: number;
    comentarios: { autor: string; obra: string; ref: string; rotulo: string; original: string; pt: string; href: string; fonte: string }[];
    confissoes: { documento: string; sigla: string; ano: number; secao: string; pergunta: string | null; original: string; pt: string; href: string; fonte: string }[];
    fontes: string[];
    aviso: string;
  };
  devocional: { minutos: number; selo: string; aplicacao: string; perguntas: string[]; oracao: string; apoio: string[] };
  referencias: { itens: (Link & { votos: number })[]; fonte: string } | null;
  musica: { titulo: string; artista: string; ano?: number; album?: string; lingua: string; url: string; plataforma: string; tema: string; alt?: { url: string; plataforma: string } } | null;
};

const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
/** "2026-12-11" -> "sexta-feira, 11 de dezembro de 2026" (sem depender do fuso do servidor) */
export function fmtDate(d: string, withWeekday = true) {
  const [y, m, day] = d.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
  return `${withWeekday ? `${DIAS[wd]}, ` : ""}${day} de ${MESES[m - 1]} de ${y}`;
}
export function fmtShort(d: string) {
  const [, m, day] = d.split("-").map(Number);
  return `${day} ${MESES[m - 1].slice(0, 3)}`;
}

const DIAS_CURTOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
/** "2026-12-11" -> "sexta, 11 dez" */
export function shortDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return `${DIAS_CURTOS[new Date(Date.UTC(y, m - 1, day)).getUTCDay()]}, ${day} ${MESES[m - 1].slice(0, 3)}`;
}
