// Comentários de domínio público disponíveis por capítulo/versículo (texto da Free Use Bible API, bible.helloao.org).
export type CommentaryMeta = {
  id: string;
  name: string;
  author: string;
  years: string;
  tradition: string;
  scope: "AT" | "NT" | "ambos";
  books?: string[]; // restrito a estes livros
  note: string;
  link: (bookUsfm: string, osis: string, slugEn: string, ch: number) => string;
};

const sl = (code: string) => (_u: string, _o: string, en: string, ch: number) =>
  `https://www.studylight.org/commentaries/eng/${code}/${en.toLowerCase().replace(/ /g, "-").replace("song-of-songs", "song-of-solomon")}-${ch}.html`;

export const COMMENTARIES: CommentaryMeta[] = [
  {
    id: "spurgeon-tod",
    name: "O Tesouro de Davi (The Treasury of David)",
    author: "C. H. Spurgeon (1834–1892)",
    years: "1869–1885",
    tradition: "Batista reformado; exposição, notas e citações de puritanos e reformadores, e esboços para pregadores",
    scope: "AT",
    books: ["Psa"],
    note: "Edição Markdown CC0 (lyteword/chspurgeon-tod).",
    link: (_u, _o, _en, ch) => `https://www.studylight.org/commentaries/eng/tod/psalms-${ch}.html`,
  },
  {
    id: "john-calvin",
    name: "Comentários de João Calvino",
    author: "João Calvino (1509–1564)",
    years: "1540–1564; trad. inglesa da Calvin Translation Society, 1844–1856",
    tradition: "Reformador de Genebra",
    scope: "ambos",
    note: "Calvino não comentou todos os livros (faltam p.ex. Juízes–Ester, Provérbios, Eclesiastes, Cânticos, 2–3 João e Apocalipse).",
    link: sl("cal"),
  },
  {
    id: "matthew-henry",
    name: "Comentário Completo de Matthew Henry",
    author: "Matthew Henry (1662–1714)",
    years: "1708–1710",
    tradition: "Puritano presbiteriano (não-conformista inglês)",
    scope: "ambos",
    note: "Exposição devocional e prática, seção por seção.",
    link: sl("mhm"),
  },
  {
    id: "john-gill",
    name: "Exposição da Bíblia de John Gill",
    author: "John Gill (1697–1771)",
    years: "1746–1766",
    tradition: "Batista calvinista (particular)",
    scope: "ambos",
    note: "Versículo por versículo, com muito material rabínico e filológico.",
    link: sl("geb"),
  },
  {
    id: "keil-delitzsch",
    name: "Comentário de Keil & Delitzsch",
    author: "C. F. Keil (1807–1888) e F. Delitzsch (1813–1890)",
    years: "1861–1875",
    tradition: "Luterano confessional (gramático-histórico; muito usado por reformados)",
    scope: "AT",
    note: "Referência técnica para o hebraico do Antigo Testamento.",
    link: sl("kdo"),
  },
  {
    id: "geneva",
    name: "Notas da Bíblia de Genebra",
    author: "Exilados ingleses em Genebra (W. Whittingham et al.)",
    years: "1560/1599",
    tradition: "Reformada (círculo de Calvino e Beza)",
    scope: "ambos",
    note: "As notas marginais que formaram a piedade puritana.",
    link: sl("gsb"),
  },
  {
    id: "jamieson-fausset-brown",
    name: "Comentário Jamieson-Fausset-Brown",
    author: "R. Jamieson, A. R. Fausset e D. Brown",
    years: "1871",
    tradition: "Evangélico (Igreja da Escócia / anglicano)",
    scope: "ambos",
    note: "Comentário crítico-explicativo conciso.",
    link: sl("jfb"),
  },
];
