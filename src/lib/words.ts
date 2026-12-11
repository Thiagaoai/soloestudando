// Normaliza as palavras do TAHOT/TAGNT para um formato comum de exibição.
export type WordSeg = { strong: string; morph: string; gloss: string; root: boolean };
export type Word = {
  lang: "he" | "gr";
  text: string; // forma exibida
  translit: string;
  gloss: string; // glosa contextual em inglês
  strong: string; // dStrong principal (raiz)
  morph: string;
  segs: WordSeg[]; // prefixos/sufixos (hebraico)
  lemma?: string;
  es?: string; // glosa em espanhol (grego)
  pt?: string; // glosa traduzida para o português (tradução automática, public/data/orig-pt)
  type?: string; // tipo de texto (L, Q(K), NKO, K, N(K)O ...)
  editions?: string;
  variant?: string;
  notes?: string;
  inNA: boolean;
  inTR: boolean;
  differs: boolean; // há variante TR × texto crítico nesta palavra
  index: number;
};

export function toWords(lang: "he" | "gr", raw: string[][]): Word[] {
  return raw.map((w, index) => (lang === "he" ? heWord(w, index) : grWord(w, index)));
}

function heWord(w: string[], index: number): Word {
  const [heb, translit, gloss, dstrongs, morph, type, variant] = w;
  const strongs = (dstrongs || "").split("/");
  const lang = (morph || "H")[0];
  const morphs = (morph || "").slice(1).split("/");
  const glosses = (gloss || "").split("/");
  const segs: WordSeg[] = strongs.map((s, i) => {
    const root = /\{/.test(s);
    const clean = (s.match(/[HA]?\d{4}[A-Za-z]?/) || [""])[0];
    return { strong: clean ? "H" + clean.replace(/^[HA]/, "") : "", morph: lang + (morphs[i] || ""), gloss: (glosses[i] || "").trim(), root };
  });
  const main = segs.find((s) => s.root) || segs[segs.length - 1] || { strong: "", morph: "" };
  return {
    lang: "he",
    text: (heb || "").replace(/[/\\]/g, ""),
    translit: (translit || "").replace(/\//g, ""),
    gloss: (gloss || "").replace(/\/\s*/g, " ").trim(),
    strong: main.strong,
    morph: morph || "",
    segs,
    type,
    variant,
    inNA: true,
    inTR: true,
    differs: !!variant,
    index,
  };
}

function grWord(w: string[], index: number): Word {
  const [greek, translit, gloss, dstrong, morph, lemma, es, type, editions, variant, notes] = w;
  const t = type || "NKO";
  // N = texto crítico, K = Textus Receptus; entre parênteses = a outra edição tem forma variante desta palavra;
  // minúsculas = diferença pequena que não altera a tradução.
  const inNA = /n/i.test(t);
  const inTR = /k/i.test(t);
  const differs = /\(K\)|\(N\)/.test(t) || (/N/.test(t) && !inTR) || (/K/.test(t) && !inNA);
  return {
    lang: "gr",
    text: (greek || "").replace(/¶/g, "").trim(),
    translit: translit || "",
    gloss: gloss || "",
    strong: (dstrong || "").trim(),
    morph: morph || "",
    segs: [],
    lemma,
    es,
    type: t,
    editions,
    variant,
    notes,
    inNA,
    inTR,
    differs,
    index,
  };
}

export const stripCantillation = (s: string) => s.replace(/[֑-ֽ֯׀׃]/g, (c) => (c === "׃" ? "׃" : c === "׀" ? "׀" : ""));

/** glosa no idioma da interface: português (tradução automática) quando houver; senão a original em inglês */
export function shownGloss(w: Word, lang: string) {
  return (lang === "pt" && w.pt ? w.pt : w.gloss).replace(/[<>]/g, "");
}
