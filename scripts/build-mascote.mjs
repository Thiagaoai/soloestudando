// Gera o mascote do Knox (assistente de estudo) em SVG, com três expressões.
// Personagem original e estilizado — inspirado num reformador escocês do séc. XVI (barba, gorro, toga, livro),
// sem ser retrato de John Knox. Saída: public/brand/knox-{saudacao,pensando,respondendo}.svg
import fs from "node:fs";

const C = { robe: "#16223A", robe2: "#22324F", collar: "#FBF7F2", skin: "#F4C9A5", blush: "#EE9C86", beard: "#C2622E", beard2: "#A54F22",
  cap: "#16223A", band: "#E2552B", book: "#E2552B", page: "#FFF6E8", ink: "#16223A", bubble: "#FFFFFF" };

const base = (inner, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Knox, assistente de estudo">
${extra}
  <!-- corpo: toga escura com faixas brancas de pregador -->
  <path d="M52 196c2-40 20-62 48-62s46 22 48 62z" fill="${C.robe}"/>
  <path d="M88 136h24l-4 26h-16z" fill="${C.collar}"/>
  <path d="M100 138v24" stroke="${C.robe2}" stroke-width="2"/>
  <!-- cabeça -->
  <circle cx="100" cy="92" r="42" fill="${C.skin}"/>
  <!-- barba: arredondada e jovem -->
  <path d="M60 96c2 30 18 48 40 48s38-18 40-48c-8 10-20 14-40 14s-32-4-40-14z" fill="${C.beard}"/>
  <path d="M84 114c5-4 11-5 16-2 5-3 11-2 16 2-5 2-10 2-16 0-6 2-11 2-16 0z" fill="${C.beard2}"/>
  <!-- gorro (barrete) com faixa -->
  <path d="M56 72c0-26 20-38 44-38s44 12 44 38c-14-7-28-10-44-10s-30 3-44 10z" fill="${C.cap}"/>
  <path d="M57 70c14-7 28-10 43-10s29 3 43 10l-1 6c-13-6-27-9-42-9s-29 3-42 9z" fill="${C.band}"/>
  <circle cx="74" cy="104" r="6" fill="${C.blush}" opacity=".55"/><circle cx="126" cy="104" r="6" fill="${C.blush}" opacity=".55"/>
${inner}
</svg>
`;

const book = (x, y, open = false) =>
  open
    ? `  <g transform="translate(${x} ${y})"><path d="M0 8c12-6 24-6 36 0 12-6 24-6 36 0v30c-12-6-24-6-36 0-12-6-24-6-36 0z" fill="${C.page}" stroke="${C.book}" stroke-width="4" stroke-linejoin="round"/><path d="M36 8v30" stroke="${C.book}" stroke-width="3"/><path d="M8 18h20M8 25h16M44 18h20M44 25h16" stroke="${C.ink}" stroke-width="2" stroke-linecap="round" opacity=".35"/></g>`
    : `  <g transform="translate(${x} ${y})"><rect width="34" height="42" rx="4" fill="${C.book}"/><rect x="4" y="3" width="26" height="36" rx="2" fill="none" stroke="${C.page}" stroke-width="2" opacity=".6"/><path d="M17 12v14M11 18h12" stroke="${C.page}" stroke-width="3" stroke-linecap="round"/></g>`;
const hand = (x, y) => `  <circle cx="${x}" cy="${y}" r="9" fill="${C.skin}"/>`;

const variants = {
  // saudação: sorriso, olhos felizes, mão acenando, livro no braço
  saudacao: base(
    `  <path d="M82 92q6-7 12 0M106 92q6-7 12 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M86 112q14 12 28 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M146 150c10-12 14-26 12-40" stroke="${C.robe}" stroke-width="16" stroke-linecap="round"/>
${hand(158, 104)}
  <path d="M168 92l6-6M172 102l8-2M164 84l2-8" stroke="${C.band}" stroke-width="3" stroke-linecap="round"/>
${book(52, 148)}`,
  ),
  // pensando: olhos para cima, sobrancelha erguida, mão no queixo, balões de pensamento
  pensando: base(
    `  <circle cx="90" cy="88" r="4.5" fill="${C.ink}"/><circle cx="114" cy="88" r="4.5" fill="${C.ink}"/>
  <path d="M82 78l14-3M106 75l14 1" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
  <path d="M92 114q8-3 16 1" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M60 170c4-16 14-26 30-32" stroke="${C.robe}" stroke-width="16" stroke-linecap="round"/>
${hand(96, 136)}
${book(122, 150)}`,
    `  <circle cx="156" cy="56" r="6" fill="${C.bubble}" stroke="${C.line ?? "#E6E1D8"}" stroke-width="2"/>
  <circle cx="170" cy="38" r="9" fill="${C.bubble}" stroke="#E6E1D8" stroke-width="2"/>
  <ellipse cx="176" cy="16" rx="18" ry="12" fill="${C.bubble}" stroke="#E6E1D8" stroke-width="2"/>
  <circle cx="168" cy="16" r="2.5" fill="${C.band}"/><circle cx="176" cy="16" r="2.5" fill="${C.band}"/><circle cx="184" cy="16" r="2.5" fill="${C.band}"/>`,
  ),
  // respondendo: livro aberto nas mãos, boca falando, balão de fala
  respondendo: base(
    `  <circle cx="88" cy="90" r="4.5" fill="${C.ink}"/><circle cx="112" cy="90" r="4.5" fill="${C.ink}"/>
  <path d="M82 80q6-3 12-1M106 79q6-2 12 1" stroke="${C.ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="114" rx="7" ry="5" fill="${C.ink}"/>
${book(64, 150, true)}
${hand(66, 172)}${hand(134, 172)}`,
    `  <path d="M144 18h44a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-26l-10 10v-10h-8a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z" fill="${C.bubble}" stroke="#E6E1D8" stroke-width="2"/>
  <path d="M146 30h40M146 38h30M146 46h36" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
  ),
  // celebrando: olhos fechados de alegria, boca aberta, os dois braços para cima, faíscas
  celebrando: base(
    `  <path d="M80 90q7-8 14 0M106 90q7-8 14 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M86 108q14 16 28 0z" fill="${C.ink}"/><path d="M92 113q8 5 16 0" stroke="${C.blush}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M58 150c-12-12-16-28-14-44" stroke="${C.robe}" stroke-width="16" stroke-linecap="round"/>
  <path d="M142 150c12-12 16-28 14-44" stroke="${C.robe}" stroke-width="16" stroke-linecap="round"/>
${hand(44, 100)}${hand(156, 100)}
  <path d="M30 80l-6-6M36 72l-2-8M24 92l-8 0M170 80l6-6M164 72l2-8M176 92l8 0" stroke="${C.band}" stroke-width="3" stroke-linecap="round"/>
  <g fill="${C.band}"><path d="M100 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M40 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M160 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>`,
  ),
  // explicando: um olho piscando, sorriso de canto, dedo erguido, livro aberto na outra mão
  explicando: base(
    `  <circle cx="88" cy="90" r="4.5" fill="${C.ink}"/><path d="M106 91q6-4 12 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M82 79q6-4 12-1M106 80q6-3 12 0" stroke="${C.ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M88 112q12 8 24-2" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M146 150c8-14 10-30 6-44" stroke="${C.robe}" stroke-width="16" stroke-linecap="round"/>
${hand(152, 102)}
  <rect x="148" y="72" width="8" height="24" rx="4" fill="${C.skin}"/>
  <path d="M164 64l6-6M168 76l8-1" stroke="${C.band}" stroke-width="3" stroke-linecap="round"/>
${book(38, 152, true)}
${hand(48, 176)}`,
  ),
};
fs.mkdirSync("public/brand", { recursive: true });
for (const [k, svg] of Object.entries(variants)) {
  fs.writeFileSync(`public/brand/knox-${k}.svg`, svg);
  // recorte do rosto para avatares pequenos (botões e barra de baixo)
  fs.writeFileSync(`public/brand/knox-${k}-rosto.svg`, svg.replace('viewBox="0 0 200 200"', 'viewBox="40 28 120 120"'));
}
console.log("mascote:", Object.keys(variants).join(", "));
