// Gera public/data/devocional/AAAA-MM-DD.json e index.json a partir dos arquivos de autoria (scripts/devocional/estudos/*.json).
//   node scripts/devocional/build.mjs            (todos)
//   node scripts/devocional/build.mjs 2026-12-11 (um)
//
// O arquivo de autoria escolhe a passagem, a palavra, os campos de contexto, os trechos dos comentários e das confissões
// e traz o texto do projeto (sentido da palavra, traduções dos trechos, devocional). Este script:
//  - copia o texto bíblico, os dados do léxico, o contexto e a cronologia direto dos dados do app;
//  - confere que cada trecho de comentário/confissão é cópia literal da fonte e que a confissão cita mesmo a passagem;
//  - grava o campo "fontes" de cada parte.
import fs from "node:fs";
import path from "node:path";
import {
  ROOT, BOOK, parseRef, refLabel, refHref, passageText, origWords, mainStrong, lex, xrefs, xrefLabel, xrefHref, confIdx,
  confDoc, chMeta, eventsById, placesById, tsModules, commentary, commentaryVerse, COMMENTARIES, verseText,
} from "./lib.mjs";

const SRC = path.join(ROOT, "scripts/devocional/estudos");
const OUT = path.join(ROOT, "public/data/devocional");
fs.mkdirSync(OUT, { recursive: true });
const { CONTEXT, EPISODES, morph, ptName, eraOf } = await tsModules();

const CTX_LABEL = { autor: "Autor", data: "Data", destinatarios: "Destinatários", cenario: "Cenário", contexto: "Contexto político e cultural", proposito: "Propósito", cristo: "Leitura histórico-redentiva" };
const BLIVRE = "Bíblia Livre (2018), de Diego Santos, Mario Sérgio e Marco Teles — CC BY 3.0 BR (eBible.org)";
const norm = (s) => s.normalize("NFC").replace(/\s+/g, " ").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').trim();
const errors = [];
const fail = (d, m) => errors.push(`${d}: ${m}`);

async function build(a) {
  const d = a.date;
  const r = parseRef(a.leitura.ref);
  const book = BOOK[r.book];
  const foco = a.leitura.foco ?? r.v1;

  // 1. leitura
  const texto = passageText(a.leitura.ref);
  if (texto.some(([, t]) => !t)) fail(d, `texto vazio em ${a.leitura.ref}`);
  const leitura = {
    minutos: 5,
    ref: a.leitura.ref,
    rotulo: refLabel(a.leitura.ref),
    href: refHref(a.leitura.ref),
    capitulo: `/estudo/${book.slug}/${r.ch}`,
    foco,
    texto,
    segunda: a.leitura.segunda
      ? { ref: a.leitura.segunda, rotulo: refLabel(a.leitura.segunda), href: refHref(a.leitura.segunda), texto: passageText(a.leitura.segunda) }
      : null,
    fontes: [BLIVRE],
  };
  if (leitura.segunda?.texto.some(([, t]) => !t)) fail(d, `texto vazio em ${a.leitura.segunda}`);

  // ligação AT ↔ NT (série de janeiro): tem de existir nas referências cruzadas do app
  let ligacao = null;
  if (a.ligacao) {
    const [from, to] = a.ligacao.xref;
    const fr = from.split(".");
    const hit = xrefs(fr[0], +fr[1], +fr[2]).find(([x]) => x === to);
    if (!hit) fail(d, `ligação ${from} → ${to} não está no OpenBible do app`);
    ligacao = {
      titulo: a.ligacao.titulo,
      frase: a.ligacao.frase,
      de: { ref: from, rotulo: xrefLabel(from), href: xrefHref(from) },
      para: { ref: to, rotulo: xrefLabel(to), href: xrefHref(to) },
      votos: hit ? hit[1] : 0,
      fonte: "Referência cruzada: OpenBible.info (CC BY), a partir do Treasury of Scripture Knowledge",
    };
  }

  // 2. palavra
  const P = a.palavra;
  const pr = P.ref ? parseRef(P.ref) : { book: r.book, ch: r.ch, v1: foco };
  const { lang, words } = origWords(pr.book, pr.ch, pr.v1);
  const w = words[P.idx];
  if (!w) fail(d, `palavra ${P.idx} não existe em ${pr.book}.${pr.ch}.${pr.v1}`);
  const strong = P.strong || mainStrong(w, lang);
  const L = lex(strong);
  if (!L) fail(d, `léxico ausente para ${strong}`);
  const e = L?.entry || {};
  const mcode = w ? w[4] : "";
  const mres = lang === "he" ? morph.parseHebrewMorph(mcode) : morph.parseGreekMorph(mcode);
  const xs = xrefs(pr.book, pr.ch, pr.v1);
  const palavra = {
    minutos: 3,
    ref: `${pr.book}.${pr.ch}.${pr.v1}`,
    rotulo: `${BOOK[pr.book].pt} ${pr.ch}:${pr.v1}`,
    lingua: lang === "he" ? "hebraico" : "grego",
    forma: w ? w[0].replace(/[\\/]/g, "") : "",
    transliteracaoForma: w ? w[1] : "",
    glosaInterlinear: w ? w[2] : "",
    lema: e.l,
    transliteracao: e.t,
    strong: L?.key,
    strongDef: e.s?.def || null,
    strongKjv: e.s?.kjv || null,
    derivacao: e.s?.der || null,
    bdb: e.bdb ? e.bdb.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").slice(0, 400) : null,
    abbottSmith: e.d ? e.d.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").slice(0, 400) : null,
    glosa: e.g,
    ocorrencias: L?.occ.length || e.n || 0,
    morfologia: { codigo: mcode, resumo: mres.summary, partes: (mres.segments?.length ? mres.segments.flatMap((s) => s.parts) : mres.parts).map((p) => `${p.label}: ${p.value}`) },
    sentido: P.sentido,
    outras: (P.outras || []).map((x) => ({ ref: x, rotulo: xrefLabel(x), href: xrefHref(x), texto: verseOf(x) })),
    href: `/lexico/${L?.key}`,
    fontes: [
      lang === "he" ? "Texto hebraico e morfologia: TAHOT — Tyndale House/STEPBible (CC BY 4.0), do Códice de Leningrado (WLC/OSHB)" : "Texto grego e morfologia: TAGNT — Tyndale House/STEPBible (CC BY 4.0)",
      "Léxico: Strong (domínio público), glosas TBESH/TBESG — STEPBible (CC BY 4.0)" + (e.bdb ? ", Brown-Driver-Briggs (1906)" : "") + (e.d ? ", Abbott-Smith (1922)" : ""),
      "Ocorrências: índice do app sobre o texto original",
      ...(P.fontesExtra || []),
    ],
  };
  for (const x of P.outras || []) {
    if (!verseOf(x)) fail(d, `outra ocorrência sem texto: ${x}`);
    if (L && !L.occ.includes(x)) fail(d, `${x} não é ocorrência de ${L.key} no índice do app`);
  }

  // 3. contexto
  const C = CONTEXT[r.book];
  const A = a.contexto || {};
  const itens = (A.campos || []).map((k) => {
    if (!C[k]) fail(d, `campo de contexto ${k} inexistente`);
    return { rotulo: CTX_LABEL[k] || k, texto: C[k], fonte: `Contexto histórico do app — ${book.pt}, “${CTX_LABEL[k] || k}”` };
  });
  const eps = EPISODES.filter((x) => x.book === r.book && x.from <= r.ch && x.to >= r.ch && (!A.episodio || x.title === A.episodio));
  if (A.episodio && !eps.length) fail(d, `episódio “${A.episodio}” não encontrado`);
  if (A.episodio)
    for (const ep of eps) itens.push({ rotulo: `Episódio: ${ep.title}`, texto: `${ep.texto}${ep.data ? ` (Data: ${ep.data}.)` : ""}`, fonte: `Contexto histórico do app — episódios notáveis de ${book.pt}` });
  const m = chMeta(r.book, r.ch);
  const era = m?.y && A.cronologia !== false ? eraOf(m.y[0]) : null;
  const contexto = {
    minutos: 4,
    itens,
    epoca: era ? { nome: era.nome, resumo: era.resumo, ano: m.y[0] } : null,
    lugares: m && A.lugares !== false ? placesById(m.pl).slice(0, 8).map((p) => ptName(p.n)) : [],
    href: `/estudo/${book.slug}/${r.ch}?v=${foco}&aba=contexto`,
    fontes: [
      `Contexto histórico do app (escrito para o projeto com base em: ${C.fontes.join("; ")})`,
      ...(era || m?.pl?.length ? ["Época e lugares do capítulo: cronologia do app e Theographic Bible Metadata (CC BY-SA 4.0); nomes na forma da Bíblia Livre/Almeida"] : []),
    ],
  };

  // 4. tradição reformada
  const comentarios = [];
  for (const c of a.tradicao.comentarios) {
    const cr = parseRef(c.ref);
    const chap = await commentary(c.id, cr.book, cr.ch);
    const full = commentaryVerse(chap, cr.v1);
    if (!norm(full).includes(norm(c.trecho))) fail(d, `trecho de ${c.id} ${c.ref} não é literal: “${c.trecho.slice(0, 60)}…”`);
    if (!c.pt) fail(d, `trecho de ${c.id} sem tradução`);
    const meta = COMMENTARIES[c.id];
    comentarios.push({
      autor: meta.nome,
      obra: meta.obra,
      ref: c.ref,
      rotulo: refLabel(c.ref),
      original: c.trecho,
      pt: c.pt,
      href: `/estudo/${BOOK[cr.book].slug}/${cr.ch}?v=${cr.v1}&aba=comentarios&autor=${encodeURIComponent(c.id)}`,
      fonte: `${meta.nome}, ${meta.obra}, sobre ${refLabel(c.ref)} — texto em inglês, domínio público (Free Use Bible API, bible.helloao.org)`,
    });
  }
  const confissoes = [];
  for (const c of a.tradicao.confissoes) {
    const doc = confDoc(c.doc);
    const s = doc?.sections.find((x) => x.k === c.k);
    if (!s) {
      fail(d, `confissão ${c.doc}#${c.k} não existe`);
      continue;
    }
    // a seção precisa citar algum versículo do estudo (índice do app)
    const cr = parseRef(c.ref || a.leitura.ref);
    let cita = false;
    for (let v = cr.v1; v <= cr.v2; v++) if (confIdx(cr.book, cr.ch, v).some(([doc2, k2]) => doc2 === c.doc && k2 === c.k)) cita = true;
    if (!cita) fail(d, `${c.doc}#${c.k} não cita ${c.ref || a.leitura.ref} no índice do app`);
    const body = s.q ? `${s.q} ${s.a}` : s.text || "";
    const trecho = c.trecho || body;
    if (!norm(body).includes(norm(trecho))) fail(d, `trecho de ${c.doc}#${c.k} não é literal`);
    confissoes.push({
      documento: doc.title,
      sigla: doc.abbr,
      ano: doc.year,
      secao: `${s.label}${s.title ? ` — ${s.title}` : ""}`,
      pergunta: c.trecho ? null : s.q || null,
      original: c.trecho ? c.trecho : s.q ? s.a : s.text,
      pt: c.pt,
      href: `/confissoes/${c.doc}#s-${encodeURIComponent(c.k)}`,
      fonte: `${doc.title} (${doc.year}), ${s.label} — cita ${refLabel(c.ref || a.leitura.ref)} como texto-prova; ${doc.source || "texto do app"}`,
    });
  }
  const tradicao = { minutos: 5, comentarios, confissoes, fontes: [...new Set([...comentarios.map((c) => c.fonte), ...confissoes.map((c) => c.fonte)])], aviso: "Traduções dos trechos: tradução do projeto, revisão pendente." };

  // 5. devocional
  const D = a.devocional;
  if (!D.aplicacao || D.perguntas?.length !== 3 || !D.oracao) fail(d, "devocional incompleto");
  const devocional = { minutos: 3, selo: "texto do projeto, revisão pendente", aplicacao: D.aplicacao, perguntas: D.perguntas, oracao: D.oracao, apoio: D.apoio || ["Partes 1–4 deste estudo"] };

  // referências cruzadas (OpenBible) do versículo-foco que o estudo menciona
  const xsel = (a.referencias || []).map((x) => {
    const hit = xs.find(([y]) => y === x) || xrefs(r.book, r.ch, foco).find(([y]) => y === x);
    if (!hit) fail(d, `referência cruzada ${x} não está no OpenBible para o versículo-foco`);
    return { ref: x, rotulo: xrefLabel(x), href: xrefHref(x), votos: hit ? hit[1] : 0, texto: verseOf(x) };
  });

  const out = {
    date: d,
    serie: a.serie,
    titulo: a.titulo,
    tema: a.tema,
    minutos: 20,
    leitura,
    palavra,
    contexto,
    tradicao,
    devocional,
    ligacao,
    referencias: xsel.length ? { itens: xsel, fonte: "Referências cruzadas: OpenBible.info (CC BY), a partir do Treasury of Scripture Knowledge" } : null,
    musica: a.musica || null,
  };
  return out;
}

function verseOf(x) {
  const [b, c, v] = x.split("-")[0].split(".");
  if (!BOOK[b]) return "";
  return verseText(b, +c, +v.split("-")[0]);
}

const only = process.argv[2];
const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".json") && (!only || f.startsWith(only))).sort();
for (const f of files) {
  const a = JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8"));
  const out = await build(a);
  fs.writeFileSync(path.join(OUT, `${a.date}.json`), JSON.stringify(out, null, 1) + "\n");
}
// índice (todas as datas com estudo)
const all = fs.readdirSync(SRC).filter((f) => f.endsWith(".json")).sort();
const index = all.map((f) => {
  const a = JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8"));
  return { date: a.date, titulo: a.titulo, ref: a.leitura.ref, rotulo: refLabel(a.leitura.ref), serie: a.serie };
});
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index, null, 1) + "\n");
if (errors.length) {
  console.error("ERROS:\n" + errors.join("\n"));
  process.exit(1);
}
console.log(`ok: ${files.length} estudo(s), índice com ${index.length}`);
