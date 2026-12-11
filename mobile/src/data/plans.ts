// Planos de leitura gerados a partir da tabela de livros/capítulos.
import { BOOKS, type Book } from "../lib/books";
import { TOPICS } from "./topics";

export type Reading = { label: string; href: string };
export type PlanDay = { day: number; readings: Reading[] };
export type Plan = { id: string; nome: string; descricao: string; dias: number; build: () => PlanDay[] };

type Ch = { book: Book; ch: number };
const chaptersOf = (filter: (b: Book) => boolean): Ch[] =>
  BOOKS.filter(filter).flatMap((b) => Array.from({ length: b.chapters }, (_, i) => ({ book: b, ch: i + 1 })));

/** divide capítulos em N dias de forma equilibrada e agrupa intervalos do mesmo livro */
function split(chs: Ch[], days: number): Reading[][] {
  const out: Reading[][] = [];
  for (let d = 0; d < days; d++) {
    const a = Math.floor((d * chs.length) / days);
    const z = Math.floor(((d + 1) * chs.length) / days);
    const slice = chs.slice(a, z);
    const groups: Reading[] = [];
    let i = 0;
    while (i < slice.length) {
      let j = i;
      while (j + 1 < slice.length && slice[j + 1].book.id === slice[i].book.id) j++;
      const b = slice[i].book;
      const label = i === j ? `${b.pt} ${slice[i].ch}` : `${b.pt} ${slice[i].ch}–${slice[j].ch}`;
      groups.push({ label, href: `/estudo/${b.slug}/${slice[i].ch}` });
      i = j + 1;
    }
    out.push(groups);
  }
  return out;
}

const seq = (filter: (b: Book) => boolean, days: number) => () => split(chaptersOf(filter), days).map((r, i) => ({ day: i + 1, readings: r }));
const ids = (...xs: string[]) => (b: Book) => xs.includes(b.id);

export const PLANS: Plan[] = [
  {
    id: "biblia-1-ano", nome: "Bíblia em um ano", dias: 365,
    descricao: "Toda a Bíblia em 365 dias: Antigo e Novo Testamento lidos em paralelo (cerca de 3 a 4 capítulos por dia).",
    build: () => {
      const at = split(chaptersOf((b) => b.testament === "AT" && b.id !== "Psa" && b.id !== "Pro"), 365);
      const nt = split(chaptersOf((b) => b.testament === "NT"), 365);
      const sp = split(chaptersOf(ids("Psa", "Pro")), 365);
      return at.map((r, i) => ({ day: i + 1, readings: [...r, ...nt[i], ...sp[i]] }));
    },
  },
  { id: "biblia-sequencial", nome: "Bíblia em ordem (1 ano)", dias: 365, descricao: "De Gênesis a Apocalipse em 365 dias.", build: seq(() => true, 365) },
  { id: "nt-90", nome: "Novo Testamento em 90 dias", dias: 90, descricao: "Cerca de 3 capítulos por dia.", build: seq((b) => b.testament === "NT", 90) },
  { id: "evangelhos-40", nome: "Os Evangelhos em 40 dias", dias: 40, descricao: "Mateus, Marcos, Lucas e João.", build: seq(ids("Mat", "Mrk", "Luk", "Jhn"), 40) },
  { id: "salmos-30", nome: "Salmos em 30 dias", dias: 30, descricao: "Cinco salmos por dia — o hinário da igreja reformada.", build: seq(ids("Psa"), 30) },
  { id: "proverbios-31", nome: "Provérbios em um mês", dias: 31, descricao: "Um capítulo por dia.", build: seq(ids("Pro"), 31) },
  { id: "romanos-16", nome: "Romanos em 16 dias", dias: 16, descricao: "Um capítulo por dia, com a leitura de Calvino e as confissões ao lado.", build: seq(ids("Rom"), 16) },
  { id: "pentateuco-30", nome: "Pentateuco em 30 dias", dias: 30, descricao: "Os livros de Moisés.", build: seq((b) => b.n <= 5, 30) },
  {
    id: "doutrinas", nome: "Doutrinas da fé reformada", dias: TOPICS.length,
    descricao: "Um tema por dia — TULIP, teologia do pacto e os grandes loci — com suas passagens-chave.",
    build: () =>
      TOPICS.map((t, i) => ({
        day: i + 1,
        readings: [{ label: `Tema: ${t.titulo}`, href: `/temas/${t.id}` }],
      })),
  },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** índice das seções de "Morning and Evening" para a data */
export function morningEvening(toc: string[], date = new Date()) {
  const label = `${MONTHS[date.getMonth()]} ${date.getDate()}`;
  return {
    morning: toc.findIndex((t) => t === `Morning, ${label}`),
    evening: toc.findIndex((t) => t === `Evening, ${label}`),
  };
}
