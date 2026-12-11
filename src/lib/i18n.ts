"use client";
// Interface em português, inglês e espanhol. O idioma fica salvo no aparelho; o padrão é português.
import { useCallback, useSyncExternalStore } from "react";

export type Lang = "pt" | "en" | "es";
export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "pt", label: "Português", short: "PT" },
  { id: "en", label: "English", short: "EN" },
  { id: "es", label: "Español", short: "ES" },
];
const KEY = "br-lang";

let current: Lang = "pt";
let loaded = false;
const listeners = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const v = localStorage.getItem(KEY);
    if (v === "en" || v === "es") current = v;
  } catch {}
}
export function useLang(): [Lang, (l: Lang) => void] {
  const lang = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => {
      load();
      return current;
    },
    () => "pt" as Lang,
  );
  const set = useCallback((l: Lang) => {
    current = l;
    try {
      localStorage.setItem(KEY, l);
    } catch {}
    document.documentElement.lang = l === "pt" ? "pt-BR" : l;
    listeners.forEach((f) => f());
  }, []);
  return [lang, set];
}

type Dict = Record<string, string>;
const pt: Dict = {
  // navegação
  navBooks: "Livros", navTopics: "Temas", navConfessions: "Confissões", navLibrary: "Biblioteca", navPeople: "Pessoas", navTimeline: "Cronologia",
  navPlans: "Planos", navSearch: "Busca", navNotes: "Notas", navSources: "Fontes", searchPlaceholder: "Passagem: João 3:16, Rm 8:28-30, Gn 22…",
  language: "Idioma", theme: "Tema claro/escuro", menu: "Menu",
  footer: "Textos e dados de fontes abertas e de domínio público — veja", footerLink: "Fontes e licenças",
  // leitura
  version: "Versão", mode: "Modo de exibição", modeRead: "Leitura", modeParallel: "Paralelo", modeInterlinear: "Interlinear (glosas em inglês)", chapter: "cap.",
  prevChapter: "Capítulo anterior", nextChapter: "Próximo capítulo", loading: "Carregando…", tapVerse: "Toque num versículo para ver o texto original, a raiz das palavras e o estudo.",
  accents: "Acentos", fontSize: "Tamanho da letra", fontSmaller: "Diminuir a letra", fontLarger: "Aumentar a letra", loadingStudy: "Carregando o estudo…",
  // painel
  tabOriginal: "Original", tabContext: "Contexto", tabComments: "Comentários", tabConfessions: "Confissões", tabXrefs: "Referências", tabLibrary: "Biblioteca",
  tabMap: "Mapa", tabTime: "Tempo", tabVariants: "TR × Crítico", tabLxx: "LXX", tabAssistant: "Assistente", tabNotes: "Notas",
  closePanel: "Fechar painel", highlight: "Destacar", removeHighlight: "Remover destaque", exportPdf: "Exportar o estudo em PDF", backTo: "voltar a",
  wordByWord: "Palavra por palavra · toque para aprofundar", compact: "compacto", detailed: "detalhado", noOriginal: "Texto original indisponível para este versículo.",
  first12: "Mostrando os 12 primeiros versículos da seleção.", listen: "Ouvir a pronúncia", openInLogos: "Abrir no Logos", openPassageLogos: "Abrir passagem no Logos",
  langHebrew: "Hebraico", langAramaic: "Aramaico", langHebAram: "Hebraico e aramaico", langGreekNA: "Grego · texto crítico (NA28)", langGreekTR: "Grego · Textus Receptus (1894)",
  leningrad: "Códice de Leningrado",
  // léxico
  gloss: "Glosa", glossNote: "glosa contextual, inglês", occurrences: "ocorrências", morphology: "Morfologia", translateAuto: "tradução automática",
  // busca
  searchTitle: "Busca em todos os textos", searchBtn: "Buscar", searching: "Buscando…", results: "resultado(s)", scopeBible: "Bíblia", scopeConf: "Confissões", scopeLib: "Biblioteca",
  // offline
  offlineTitle: "Ler sem internet", offlineText: "Os capítulos que você abre ficam guardados automaticamente. Para ter a Bíblia inteira no aparelho (cerca de 15 MB), baixe agora:",
  offlineBtn: "Baixar a Bíblia para usar sem internet", offlineBusy: "Baixando…", offlineDone: "Bíblia guardada no aparelho ✓", of: "de",
  translatePt: "Traduzir para português", translating: "Traduzindo…",
  esvNotice: "ESV indisponível neste servidor (falta a chave da API); mostrando a BSB.",
};
const en: Dict = {
  navBooks: "Books", navTopics: "Topics", navConfessions: "Confessions", navLibrary: "Library", navPeople: "People", navTimeline: "Timeline",
  navPlans: "Plans", navSearch: "Search", navNotes: "Notes", navSources: "Sources", searchPlaceholder: "Passage: John 3:16, Rom 8:28-30, Gen 22…",
  language: "Language", theme: "Light/dark theme", menu: "Menu",
  footer: "Texts and data from open and public-domain sources — see", footerLink: "Sources and licenses",
  version: "Version", mode: "Display mode", modeRead: "Reading", modeParallel: "Parallel", modeInterlinear: "Interlinear", chapter: "ch.",
  prevChapter: "Previous chapter", nextChapter: "Next chapter", loading: "Loading…", tapVerse: "Tap a verse to see the original text, the root of each word and the study notes.",
  accents: "Accents", fontSize: "Text size", fontSmaller: "Smaller text", fontLarger: "Larger text", loadingStudy: "Loading the study…",
  tabOriginal: "Original", tabContext: "Context", tabComments: "Commentaries", tabConfessions: "Confessions", tabXrefs: "Cross-refs", tabLibrary: "Library",
  tabMap: "Map", tabTime: "Timeline", tabVariants: "TR × Critical", tabLxx: "LXX", tabAssistant: "Assistant", tabNotes: "Notes",
  closePanel: "Close panel", highlight: "Highlight", removeHighlight: "Remove highlight", exportPdf: "Export the study as PDF", backTo: "back to",
  wordByWord: "Word by word · tap to go deeper", compact: "compact", detailed: "detailed", noOriginal: "Original text unavailable for this verse.",
  first12: "Showing the first 12 verses of the selection.", listen: "Listen to the pronunciation", openInLogos: "Open in Logos", openPassageLogos: "Open passage in Logos",
  langHebrew: "Hebrew", langAramaic: "Aramaic", langHebAram: "Hebrew and Aramaic", langGreekNA: "Greek · critical text (NA28)", langGreekTR: "Greek · Textus Receptus (1894)",
  leningrad: "Leningrad Codex",
  gloss: "Gloss", glossNote: "contextual gloss", occurrences: "occurrences", morphology: "Morphology", translateAuto: "machine translation",
  searchTitle: "Search all texts", searchBtn: "Search", searching: "Searching…", results: "result(s)", scopeBible: "Bible", scopeConf: "Confessions", scopeLib: "Library",
  offlineTitle: "Read offline", offlineText: "Chapters you open are saved automatically. To keep the whole Bible on this device (about 15 MB), download it now:",
  offlineBtn: "Download the Bible for offline use", offlineBusy: "Downloading…", offlineDone: "Bible saved on this device ✓", of: "of",
  translatePt: "Translate to Portuguese", translating: "Translating…",
  esvNotice: "ESV unavailable on this server (API key missing); showing the BSB.",
};
const es: Dict = {
  navBooks: "Libros", navTopics: "Temas", navConfessions: "Confesiones", navLibrary: "Biblioteca", navPeople: "Personas", navTimeline: "Cronología",
  navPlans: "Planes", navSearch: "Buscar", navNotes: "Notas", navSources: "Fuentes", searchPlaceholder: "Pasaje: Juan 3:16, Ro 8:28-30, Gn 22…",
  language: "Idioma", theme: "Tema claro/oscuro", menu: "Menú",
  footer: "Textos y datos de fuentes abiertas y de dominio público — vea", footerLink: "Fuentes y licencias",
  version: "Versión", mode: "Modo de lectura", modeRead: "Lectura", modeParallel: "Paralelo", modeInterlinear: "Interlineal", chapter: "cap.",
  prevChapter: "Capítulo anterior", nextChapter: "Capítulo siguiente", loading: "Cargando…", tapVerse: "Toque un versículo para ver el texto original, la raíz de cada palabra y el estudio.",
  accents: "Acentos", fontSize: "Tamaño de letra", fontSmaller: "Letra más pequeña", fontLarger: "Letra más grande", loadingStudy: "Cargando el estudio…",
  tabOriginal: "Original", tabContext: "Contexto", tabComments: "Comentarios", tabConfessions: "Confesiones", tabXrefs: "Referencias", tabLibrary: "Biblioteca",
  tabMap: "Mapa", tabTime: "Cronología", tabVariants: "TR × Crítico", tabLxx: "LXX", tabAssistant: "Asistente", tabNotes: "Notas",
  closePanel: "Cerrar panel", highlight: "Resaltar", removeHighlight: "Quitar resaltado", exportPdf: "Exportar el estudio en PDF", backTo: "volver a",
  wordByWord: "Palabra por palabra (glosas en inglés) · toque para profundizar", compact: "compacto", detailed: "detallado", noOriginal: "Texto original no disponible para este versículo.",
  first12: "Mostrando los primeros 12 versículos de la selección.", listen: "Escuchar la pronunciación", openInLogos: "Abrir en Logos", openPassageLogos: "Abrir pasaje en Logos",
  langHebrew: "Hebreo", langAramaic: "Arameo", langHebAram: "Hebreo y arameo", langGreekNA: "Griego · texto crítico (NA28)", langGreekTR: "Griego · Textus Receptus (1894)",
  leningrad: "Códice de Leningrado",
  gloss: "Glosa", glossNote: "glosa contextual, inglés", occurrences: "apariciones", morphology: "Morfología", translateAuto: "traducción automática",
  searchTitle: "Buscar en todos los textos", searchBtn: "Buscar", searching: "Buscando…", results: "resultado(s)", scopeBible: "Biblia", scopeConf: "Confesiones", scopeLib: "Biblioteca",
  offlineTitle: "Leer sin internet", offlineText: "Los capítulos que abre se guardan automáticamente. Para tener toda la Biblia en el dispositivo (unos 15 MB), descárguela ahora:",
  offlineBtn: "Descargar la Biblia para usar sin internet", offlineBusy: "Descargando…", offlineDone: "Biblia guardada en el dispositivo ✓", of: "de",
  translatePt: "Traducir al portugués", translating: "Traduciendo…",
  esvNotice: "ESV no disponible en este servidor (falta la clave de la API); se muestra la BSB.",
};
const DICTS: Record<Lang, Dict> = { pt, en, es };

export function useT() {
  const [lang] = useLang();
  return useCallback((k: string) => DICTS[lang][k] ?? pt[k] ?? k, [lang]);
}

// ---------------------------------------------------------------- morfologia (termos gerados em português por lib/morph.ts)
const MORPH: Record<string, [string, string]> = {
  // [inglês, espanhol]
  "Língua": ["Language", "Lengua"], Classe: ["Class", "Clase"], "Tronco (binyan)": ["Stem (binyan)", "Tronco (binyan)"], Forma: ["Form", "Forma"], Pessoa: ["Person", "Persona"],
  "Gênero": ["Gender", "Género"], "Número": ["Number", "Número"], Caso: ["Case", "Caso"], Tempo: ["Tense", "Tiempo"], Voz: ["Voice", "Voz"], Modo: ["Mood", "Modo"], Tipo: ["Type", "Tipo"],
  Possuidor: ["Possessor", "Poseedor"], "Obs.": ["Note", "Nota"],
  "aramaico": ["Aramaic", "arameo"], "hebraico": ["Hebrew", "hebreo"], verbo: ["verb", "verbo"], substantivo: ["noun", "sustantivo"], "substantivo próprio": ["proper noun", "sustantivo propio"],
  adjetivo: ["adjective", "adjetivo"], "advérbio": ["adverb", "adverbio"], pronome: ["pronoun", "pronombre"], "preposição": ["preposition", "preposición"], "conjunção": ["conjunction", "conjunción"],
  "partícula": ["particle", "partícula"], "interjeição": ["interjection", "interjección"], "artigo definido": ["definite article", "artículo definido"], sufixo: ["suffix", "sufijo"],
  "nome próprio": ["proper name", "nombre propio"], "nome de pessoa": ["personal name", "nombre de persona"], "nome de lugar": ["place name", "nombre de lugar"],
  masculino: ["masculine", "masculino"], feminino: ["feminine", "femenino"], neutro: ["neuter", "neutro"], comum: ["common", "común"], "ambos os gêneros": ["both genders", "ambos géneros"],
  singular: ["singular", "singular"], plural: ["plural", "plural"], dual: ["dual", "dual"], absoluto: ["absolute", "absoluto"], construto: ["construct", "constructo"], determinado: ["determined", "determinado"],
  nominativo: ["nominative", "nominativo"], genitivo: ["genitive", "genitivo"], dativo: ["dative", "dativo"], acusativo: ["accusative", "acusativo"], vocativo: ["vocative", "vocativo"],
  presente: ["present", "presente"], imperfeito: ["imperfect", "imperfecto"], futuro: ["future", "futuro"], aoristo: ["aorist", "aoristo"], perfeito: ["perfect", "perfecto"], "mais-que-perfeito": ["pluperfect", "pluscuamperfecto"],
  ativa: ["active", "activa"], "média": ["middle", "media"], passiva: ["passive", "pasiva"], "média ou passiva": ["middle or passive", "media o pasiva"], "sem voz": ["no voice", "sin voz"],
  indicativo: ["indicative", "indicativo"], subjuntivo: ["subjunctive", "subjuntivo"], optativo: ["optative", "optativo"], imperativo: ["imperative", "imperativo"], infinitivo: ["infinitive", "infinitivo"], "particípio": ["participle", "participio"],
  "perfeito (qatal)": ["perfect (qatal)", "perfecto (qatal)"], "imperfeito (yiqtol)": ["imperfect (yiqtol)", "imperfecto (yiqtol)"], "imperfeito consecutivo (wayyiqtol)": ["consecutive imperfect (wayyiqtol)", "imperfecto consecutivo (wayyiqtol)"],
  "perfeito consecutivo (weqatal)": ["consecutive perfect (weqatal)", "perfecto consecutivo (weqatal)"], jussivo: ["jussive", "yusivo"], coortativo: ["cohortative", "cohortativo"],
  "infinitivo absoluto": ["infinitive absolute", "infinitivo absoluto"], "infinitivo construto": ["infinitive construct", "infinitivo constructo"], "particípio ativo": ["active participle", "participio activo"], "particípio passivo": ["passive participle", "participio pasivo"],
  "pronome pessoal": ["personal pronoun", "pronombre personal"], "pronome demonstrativo": ["demonstrative pronoun", "pronombre demostrativo"], "pronome relativo": ["relative pronoun", "pronombre relativo"],
  "pronome interrogativo": ["interrogative pronoun", "pronombre interrogativo"], "pronome indefinido": ["indefinite pronoun", "pronombre indefinido"], "pronome possessivo": ["possessive pronoun", "pronombre posesivo"],
  "pronome reflexivo": ["reflexive pronoun", "pronombre reflexivo"], "pronome recíproco": ["reciprocal pronoun", "pronombre recíproco"], "numeral cardinal": ["cardinal number", "numeral cardinal"], "numeral ordinal": ["ordinal number", "numeral ordinal"],
  "marca de objeto direto (אֵת)": ["direct object marker (אֵת)", "marca de objeto directo (אֵת)"], "conjunção consecutiva (waw consecutivo)": ["consecutive conjunction (waw consecutive)", "conjunción consecutiva (waw consecutivo)"],
  "he direcional": ["directional he", "he direccional"], "he paragógico": ["paragogic he", "he paragógico"], "nun paragógico": ["paragogic nun", "nun paragógico"], negativa: ["negative", "negativa"], "negação": ["negation", "negación"],
  interrogativa: ["interrogative", "interrogativa"], demonstrativo: ["demonstrative", "demostrativo"], relativo: ["relative", "relativo"], gentílico: ["gentilic", "gentilicio"], comparativo: ["comparative", "comparativo"], superlativo: ["superlative", "superlativo"],
  "Qal passivo": ["Qal passive", "Qal pasivo"],
};
const MORPH_KEYS = Object.keys(MORPH).sort((a, b) => b.length - a.length);
const MORPH_RE = new RegExp(`(?<![\\p{L}])(${MORPH_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}])`, "gu");
/** traduz rótulos de morfologia gerados em português */
export function tMorph(s: string, lang: Lang) {
  if (lang === "pt" || !s) return s;
  const i = lang === "en" ? 0 : 1;
  return s.replace(MORPH_RE, (m) => MORPH[m]?.[i] ?? m);
}

// ---------------------------------------------------------------- versões de leitura por idioma
export type ReadVersion = "blivre" | "bpm" | "onbv" | "blt" | "tft" | "kjv" | "bsb" | "rv" | "esv" | ApiBibleVersion;
/** traduções com direitos autorais lidas pela API.Bible (só aparecem se o servidor tiver API_BIBLE_KEY) */
export type ApiBibleVersion = "ara" | "naa" | "arc" | "ntlh" | "tb" | "nvt";
export const API_BIBLE: ApiBibleVersion[] = ["ara", "naa", "arc", "ntlh", "tb", "nvt"];
export const READ_VERSIONS: { id: ReadVersion; label: string; lang: Lang }[] = [
  { id: "blivre", label: "Bíblia Livre", lang: "pt" },
  { id: "bpm", label: "Bíblia Portuguesa Mundial", lang: "pt" },
  { id: "onbv", label: "Nova Bíblia Viva (Biblica Open, 2007)", lang: "pt" },
  { id: "blt", label: "Bíblia Livre Para Todos (só NT)", lang: "pt" },
  { id: "tft", label: "Tradução para Tradutores (só NT)", lang: "pt" },
  { id: "ara", label: "Almeida Revista e Atualizada (ARA) · API.Bible", lang: "pt" },
  { id: "naa", label: "Nova Almeida Atualizada (NAA) · API.Bible", lang: "pt" },
  { id: "arc", label: "Almeida Revista e Corrigida (ARC) · API.Bible", lang: "pt" },
  { id: "ntlh", label: "Nova Tradução na Linguagem de Hoje (NTLH) · API.Bible", lang: "pt" },
  { id: "tb", label: "Tradução Brasileira (TB) · API.Bible", lang: "pt" },
  { id: "nvt", label: "Nova Versão Transformadora (NVT) · API.Bible", lang: "pt" },
  { id: "esv", label: "English Standard Version (ESV)", lang: "en" },
  { id: "bsb", label: "Berean Standard Bible (BSB)", lang: "en" },
  { id: "kjv", label: "King James Version (KJV)", lang: "en" },
  { id: "rv", label: "Reina-Valera 1909", lang: "es" },
];
// a ESV só entra quando o servidor tiver ESV_API_KEY (pedido de chave recusado pela Crossway); o padrão em inglês é a BSB
export const DEFAULT_VERSION: Record<Lang, ReadVersion> = { pt: "blivre", en: "bsb", es: "rv" };
/** traduções que só têm o Novo Testamento */
export const NT_ONLY: ReadVersion[] = ["blt", "tft"];

// ---------------------------------------------------------------- nomes dos livros
const ES_BOOKS = "Génesis|Éxodo|Levítico|Números|Deuteronomio|Josué|Jueces|Rut|1 Samuel|2 Samuel|1 Reyes|2 Reyes|1 Crónicas|2 Crónicas|Esdras|Nehemías|Ester|Job|Salmos|Proverbios|Eclesiastés|Cantares|Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Oseas|Joel|Amós|Abdías|Jonás|Miqueas|Nahúm|Habacuc|Sofonías|Hageo|Zacarías|Malaquías|Mateo|Marcos|Lucas|Juan|Hechos|Romanos|1 Corintios|2 Corintios|Gálatas|Efesios|Filipenses|Colosenses|1 Tesalonicenses|2 Tesalonicenses|1 Timoteo|2 Timoteo|Tito|Filemón|Hebreos|Santiago|1 Pedro|2 Pedro|1 Juan|2 Juan|3 Juan|Judas|Apocalipsis".split("|");
/** nome do livro no idioma da interface */
export function bookName(b: { n: number; pt: string; en: string }, lang: Lang) {
  return lang === "en" ? b.en : lang === "es" ? ES_BOOKS[b.n - 1] || b.pt : b.pt;
}
/** "João 3:16-18" no idioma da interface */
export function passageLabel(b: { n: number; pt: string; en: string }, lang: Lang, ch: number, v1?: number, v2?: number) {
  return `${bookName(b, lang)} ${ch}${v1 ? `:${v1}${v2 && v2 !== v1 ? `-${v2}` : ""}` : ""}`;
}

/** crédito e licença de cada texto (rodapé da leitura) */
export const VERSION_CREDIT: Record<string, string> = {
  blivre: "Bíblia Livre © 2018 Diego Santos, Mario Sérgio e Marco Teles, CC BY 3.0 BR (atualizada a partir da Almeida de 1819) · eBible.org",
  bpm: "Bíblia Portuguesa Mundial · domínio público · eBible.org",
  onbv: "Biblica® Open Nova Bíblia Viva™ © 2007, 2010 Biblica, Inc. Usado com permissão. Licença CC BY-SA 4.0 (texto sem alterações) · eBible.org",
  blt: "Bíblia Livre Para Todos © 2022 Free Bible Ministry, Inc. · CC BY-SA 4.0 · eBible.org",
  tft: "A Bíblia Sagrada, Tradução para Tradutores © 2018 Ellis W. Deibler, Jr. · CC BY-SA 4.0 · eBible.org (os colchetes marcam o que o tradutor explicita)",
  kjv: "King James Version (1769) · domínio público · eBible.org",
  bsb: "Berean Standard Bible · domínio público · eBible.org",
  rv: "Reina-Valera 1909 · domínio público · eBible.org",
  esv: "",
};
export const ORIGINAL_CREDIT = "Original: hebraico TAHOT (Códice de Leningrado/OSHB) e grego TAGNT (NA27/28 + Textus Receptus) — Tyndale House/STEPBible, CC BY 4.0";
