// Análise morfológica em português.
// Grego: códigos de Robinson (como usados no TAGNT/STEPBible).
// Hebraico/aramaico: códigos OpenScriptures (OSHB/ETCBC, como usados no TAHOT/STEPBible).

export type MorphPart = { label: string; value: string };
export type MorphResult = { summary: string; parts: MorphPart[] };

const G_CASE: Record<string, string> = { N: "nominativo", G: "genitivo", D: "dativo", A: "acusativo", V: "vocativo" };
const G_NUM: Record<string, string> = { S: "singular", P: "plural" };
const G_GEN: Record<string, string> = { M: "masculino", F: "feminino", N: "neutro" };
const G_TENSE: Record<string, string> = {
  P: "presente", I: "imperfeito", F: "futuro", A: "aoristo", R: "perfeito", L: "mais-que-perfeito",
};
const G_VOICE: Record<string, string> = {
  A: "ativa", M: "média", P: "passiva", E: "média ou passiva", D: "média (depoente)", O: "passiva (depoente)",
  N: "média ou passiva (depoente)", Q: "ativa impessoal", X: "sem voz",
};
const G_MOOD: Record<string, string> = {
  I: "indicativo", S: "subjuntivo", O: "optativo", M: "imperativo", N: "infinitivo", P: "particípio", R: "particípio imperativo",
};
const G_POS: Record<string, string> = {
  N: "substantivo", A: "adjetivo", T: "artigo definido", V: "verbo", P: "pronome pessoal", R: "pronome relativo",
  C: "pronome recíproco", D: "pronome demonstrativo", K: "pronome correlativo", I: "pronome interrogativo",
  X: "pronome indefinido", Q: "pronome correlativo/interrogativo", F: "pronome reflexivo", S: "pronome possessivo",
  ADV: "advérbio", CONJ: "conjunção", PREP: "preposição", PRT: "partícula", INJ: "interjeição", COND: "conjunção condicional",
  HEB: "palavra hebraica (transliterada)", ARAM: "palavra aramaica (transliterada)",
};
const G_SUFFIX: Record<string, string> = {
  C: "comparativo", S: "superlativo", N: "negativo", I: "interrogativo", T: "título/nome próprio",
  P: "nome de pessoa", L: "nome de lugar", LG: "gentílico (lugar)", PG: "gentílico (pessoa)", LI: "lugar (indeclinável)",
  ARAM: "aramaico", HEB: "hebraico", K: "forma crásica", ATT: "forma ática", ABB: "abreviada",
};

function cng(code: string, parts: MorphPart[]) {
  // ex.: NSM
  const [c, n, g] = code.split("");
  if (c && G_CASE[c]) parts.push({ label: "Caso", value: G_CASE[c] });
  if (n && G_NUM[n]) parts.push({ label: "Número", value: G_NUM[n] });
  if (g && G_GEN[g]) parts.push({ label: "Gênero", value: G_GEN[g] });
}

export function parseGreekMorph(code: string): MorphResult {
  const raw = (code || "").split(" + ")[0].trim();
  const parts: MorphPart[] = [];
  if (!raw) return { summary: "", parts };
  const segs = raw.split("-");
  const pos = segs[0];
  if (G_POS[pos] && segs.length === 1) {
    parts.push({ label: "Classe", value: G_POS[pos] });
    return { summary: G_POS[pos], parts };
  }
  if (pos === "PRT" || pos === "CONJ" || pos === "ADV" || pos === "PREP" || pos === "COND" || pos === "INJ") {
    parts.push({ label: "Classe", value: G_POS[pos] });
    if (segs[1]) parts.push({ label: "Obs.", value: G_SUFFIX[segs[1]] || (segs[1] === "N" ? "negativa" : segs[1]) });
    return { summary: parts.map((p) => p.value).join(", "), parts };
  }
  if (pos === "V") {
    parts.push({ label: "Classe", value: "verbo" });
    const tvm = segs[1] || "";
    const second = tvm.startsWith("2");
    const t = second ? tvm[1] : tvm[0];
    const v = second ? tvm[2] : tvm[1];
    const m = second ? tvm[3] : tvm[2];
    if (G_TENSE[t]) parts.push({ label: "Tempo", value: (second ? "segundo " : "") + G_TENSE[t] });
    // no perfeito e no mais-que-perfeito as formas médias e passivas são idênticas
    const mp = (t === "R" || t === "L") && (v === "M" || v === "P");
    if (G_VOICE[v]) parts.push({ label: "Voz", value: mp ? "média ou passiva" : G_VOICE[v] });
    if (G_MOOD[m]) parts.push({ label: "Modo", value: G_MOOD[m] });
    const rest = segs[2] || "";
    if (/^[123][SP]$/.test(rest)) {
      parts.push({ label: "Pessoa", value: `${rest[0]}ª` });
      parts.push({ label: "Número", value: G_NUM[rest[1]] });
    } else if (rest) cng(rest, parts);
    if (segs[3]) parts.push({ label: "Obs.", value: G_SUFFIX[segs[3]] || segs[3] });
    return { summary: parts.slice(1).map((p) => p.value).join(", "), parts };
  }
  // nomes, adjetivos, artigos, pronomes
  parts.push({ label: "Classe", value: G_POS[pos] || pos });
  let rest = segs.slice(1);
  if ((pos === "P" || pos === "F" || pos === "S") && rest[0] && /^[123]/.test(rest[0])) {
    parts.push({ label: "Pessoa", value: `${rest[0][0]}ª` });
    if (pos === "S") {
      // S-1SNSF: possuidor 1ª sing; caso/número/gênero do objeto
      const owner = rest[0][1];
      if (G_NUM[owner]) parts.push({ label: "Possuidor", value: G_NUM[owner] });
      cng(rest[0].slice(2), parts);
    } else {
      const c = rest[0].slice(1);
      if (c.length === 2) {
        // P-1GS (sem gênero)
        if (G_CASE[c[0]]) parts.push({ label: "Caso", value: G_CASE[c[0]] });
        if (G_NUM[c[1]]) parts.push({ label: "Número", value: G_NUM[c[1]] });
      } else cng(c, parts);
    }
    rest = rest.slice(1);
  } else if (rest[0]) {
    cng(rest[0], parts);
    rest = rest.slice(1);
  }
  for (const r of rest) parts.push({ label: "Obs.", value: G_SUFFIX[r] || r });
  return { summary: parts.map((p) => p.value).join(", "), parts };
}

// ---------------------------------------------------------------- hebraico
const H_STEM: Record<string, string> = {
  q: "Qal", N: "Nifal", p: "Piel", P: "Pual", h: "Hifil", H: "Hofal", t: "Hitpael", o: "Polel", O: "Polal",
  r: "Hitpolel", m: "Poel", M: "Poal", k: "Palel", K: "Pulal", Q: "Qal passivo", l: "Pilpel", L: "Polpal",
  f: "Hitpalpel", D: "Nitpael", j: "Pealal", i: "Pilel", u: "Hotpaal", c: "Tifil", v: "Hishtafel", w: "Nitpalel",
  y: "Nitpoel", z: "Hitpoel",
};
const A_STEM: Record<string, string> = {
  q: "Peal", Q: "Peil", u: "Hitpeel", p: "Pael", P: "Itpaal", M: "Hitpaal", a: "Afel", h: "Hafel", s: "Safel",
  e: "Shafel", H: "Hofal", i: "Itpeel", t: "Hishtafel", v: "Ishtafel", w: "Hitafel", o: "Polel", z: "Itpoel",
  r: "Hitpolel", f: "Hitpalpel", b: "Hefal", c: "Tifel", m: "Poel", l: "Shafel",
};
const H_CONJ: Record<string, string> = {
  p: "perfeito (qatal)", q: "perfeito consecutivo (weqatal)", i: "imperfeito (yiqtol)", w: "imperfeito consecutivo (wayyiqtol)",
  h: "coortativo", j: "jussivo", v: "imperativo", r: "particípio ativo", s: "particípio passivo",
  a: "infinitivo absoluto", c: "infinitivo construto",
};
const H_GEN: Record<string, string> = { m: "masculino", f: "feminino", b: "ambos os gêneros", c: "comum" };
const H_NUM: Record<string, string> = { s: "singular", p: "plural", d: "dual" };
const H_STATE: Record<string, string> = { a: "absoluto", c: "construto", d: "determinado" };
const H_PERS: Record<string, string> = { "1": "1ª", "2": "2ª", "3": "3ª" };

// pessoa, gênero, número e (depois do número) estado: em "msc" o último "c" é construto, não gênero comum
function pgn(s: string, parts: MorphPart[], label = "") {
  let gen = false;
  let num = false;
  for (const ch of s) {
    if (num && H_STATE[ch]) parts.push({ label: `${label}Estado`, value: H_STATE[ch] });
    else if (H_PERS[ch]) parts.push({ label: `${label}Pessoa`, value: H_PERS[ch] });
    else if (!gen && H_GEN[ch]) {
      gen = true;
      parts.push({ label: `${label}Gênero`, value: H_GEN[ch] });
    } else if (!num && H_NUM[ch]) {
      num = true;
      parts.push({ label: `${label}Número`, value: H_NUM[ch] });
    } else if (H_STATE[ch]) parts.push({ label: `${label}Estado`, value: H_STATE[ch] });
  }
}

function hebSegment(seg: string, aramaic: boolean): { title: string; parts: MorphPart[] } {
  const parts: MorphPart[] = [];
  const p = seg[0];
  const r = seg.slice(1);
  switch (p) {
    case "V": {
      const stem = (aramaic ? A_STEM : H_STEM)[r[0]] || r[0];
      parts.push({ label: "Tronco (binyan)", value: stem });
      if (H_CONJ[r[1]]) parts.push({ label: "Forma", value: H_CONJ[r[1]] });
      pgn(r.slice(2), parts);
      return { title: "verbo", parts };
    }
    case "N": {
      const t = r[0];
      if (t === "p") {
        const k = r.slice(1);
        const kind = k.startsWith("l") ? "nome de lugar" : k.startsWith("t") ? "título/nome próprio" : "nome próprio";
        parts.push({ label: "Tipo", value: kind });
        pgn(k.replace(/^[lt]/, ""), parts);
        return { title: "substantivo próprio", parts };
      }
      parts.push({ label: "Tipo", value: t === "g" ? "gentílico" : "comum" });
      pgn(r.slice(1), parts);
      return { title: "substantivo", parts };
    }
    case "A": {
      const t: Record<string, string> = { a: "adjetivo", c: "numeral cardinal", g: "gentílico", o: "numeral ordinal" };
      parts.push({ label: "Tipo", value: t[r[0]] || "adjetivo" });
      pgn(r.slice(1), parts);
      return { title: "adjetivo", parts };
    }
    case "P": {
      const t: Record<string, string> = { d: "demonstrativo", f: "indefinido", i: "interrogativo", p: "pessoal", r: "relativo" };
      parts.push({ label: "Tipo", value: t[r[0]] || r[0] });
      pgn(r.slice(1), parts);
      return { title: "pronome", parts };
    }
    case "S": {
      const t: Record<string, string> = { d: "he direcional", h: "he paragógico", n: "nun paragógico", p: "pronominal" };
      parts.push({ label: "Tipo", value: t[r[0]] || r[0] });
      pgn(r.slice(1), parts);
      return { title: "sufixo", parts };
    }
    case "T": {
      const t: Record<string, string> = {
        a: "afirmação", d: "artigo definido", e: "exortação", i: "interrogativa", j: "interjeição", m: "demonstrativa",
        n: "negação", o: "marca de objeto direto (אֵת)", r: "relativa", c: "conjunção",
      };
      return { title: t[r[0]] ? `partícula: ${t[r[0]]}` : "partícula", parts };
    }
    case "R":
      return { title: r[0] === "d" ? "preposição + artigo" : "preposição", parts };
    case "C":
      return { title: "conjunção", parts };
    case "c":
      return { title: "conjunção consecutiva (waw consecutivo)", parts };
    case "D":
      return { title: "advérbio", parts };
    default:
      return { title: seg, parts };
  }
}

export function parseHebrewMorph(code: string): MorphResult & { segments: { title: string; parts: MorphPart[] }[]; language: string } {
  const raw = (code || "").trim();
  if (!raw) return { summary: "", parts: [], segments: [], language: "" };
  const lang = raw[0];
  const aramaic = lang === "A";
  const segs = raw.slice(1).split("/");
  const segments = segs.map((s) => hebSegment(s, aramaic));
  const main = segments.find((s) => ["verbo", "substantivo", "substantivo próprio", "adjetivo", "pronome"].includes(s.title)) || segments[segments.length - 1];
  const parts: MorphPart[] = [{ label: "Língua", value: aramaic ? "aramaico" : "hebraico" }];
  parts.push({ label: "Classe", value: main.title });
  parts.push(...main.parts);
  const summary = segments
    .map((s) => (s.parts.length ? `${s.title} (${s.parts.map((p) => p.value).join(", ")})` : s.title))
    .join(" + ");
  return { summary, parts, segments, language: aramaic ? "aramaico" : "hebraico" };
}

/** abreviação curta para exibir sob a palavra no interlinear */
export function shortMorph(code: string, lang: "he" | "gr") {
  if (!code) return "";
  if (lang === "gr") return code.split(" + ")[0];
  return code.slice(1);
}
