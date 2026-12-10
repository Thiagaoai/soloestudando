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

// Comentários antigos de domínio público que só existem como fac-símile (scan com OCR) — o texto do OCR não tem
// estrutura confiável por versículo, então o app não o reproduz: oferece o link para a obra no Internet Archive.
export type ScanCommentary = { name: string; author: string; books: string[] | "AT" | "NT" | "todos"; url: string };
const IA = "https://archive.org/details/";
const IAS = (q: string) => `https://archive.org/search?query=${encodeURIComponent(q)}`;
export const SCAN_COMMENTARIES: ScanCommentary[] = [
  { name: "Commentary on the Epistle to the Romans (ed. 1882)", author: "Charles Hodge (1797–1878)", books: ["Rom"], url: `${IA}commentaryonthee00hodguoft` },
  { name: "A Commentary on the Epistle to the Ephesians (1856)", author: "Charles Hodge", books: ["Eph"], url: `${IA}commentaryon00hodg` },
  { name: "An Exposition of the First Epistle to the Corinthians (1874)", author: "Charles Hodge", books: ["1Co"], url: `${IA}expositionoffi00hodg` },
  { name: "An Exposition of the Second Epistle to the Corinthians", author: "Charles Hodge", books: ["2Co"], url: IAS('creator:"Hodge, Charles" AND title:"second epistle to the Corinthians"') },
  { name: "An Exposition of the Epistle to the Hebrews (ed. 1811–1812, 4 vols.)", author: "John Owen (1616–1683)", books: ["Heb"], url: IAS('creator:"Owen, John" AND title:"Epistle to the Hebrews" AND year:[1790 TO 1860]') },
  { name: "Annotations upon the Holy Bible, vol. 1 (1700)", author: "Matthew Poole (1624–1679)", books: "AT", url: `${IA}bim_early-english-books-1641-1700_annotations-upon-the-hol_poole-matthew_1700_1` },
  { name: "Annotations upon the Holy Bible, vol. 2 (1700)", author: "Matthew Poole e colaboradores", books: "NT", url: `${IA}bim_early-english-books-1641-1700_annotations-upon-the-hol_poole-matthew_1700_2` },
];
