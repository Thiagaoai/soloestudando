// Ilustrações em SVG no estilo do mascote do Knox (traço chapado, azul-marinho, brasa e papel).
// Ficam no lugar das imagens geradas até elas existirem (ver src/lib/images.ts).
// Saída: public/brand/ilustracoes/{home-hero,serie-advento,serie-ligacoes}.svg
import fs from "node:fs";

const C = { navy: "#16223A", navy2: "#22324F", plum: "#3A2232", ember: "#E2552B", orange: "#F7A440", gold: "#F5C66B", paper: "#FBF7F2", page: "#FFF6E8", line: "#E6E1D8", ink: "#16223A" };
const OUT = "public/brand/ilustracoes";

const stars = (n, w, h, seed = 7) => {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(0.8 + r() * 1.6).toFixed(1)}" fill="${C.paper}" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`).join("");
};
// livro aberto com a chama (a marca), centrado em (x, y), largura w
const openBook = (x, y, w, lines = true) => {
  const h = w * 0.36, s = w / 2;
  return `<g transform="translate(${x - s} ${y})">
  <path d="M0 ${h * 0.25}c${s * 0.5}-${h * 0.3} ${s * 0.75}-${h * 0.3} ${s} 0 ${s * 0.25}-${h * 0.3} ${s * 0.5}-${h * 0.3} ${s} 0v${h}c-${s * 0.25}-${h * 0.3}-${s * 0.5}-${h * 0.3}-${s} 0-${s * 0.25}-${h * 0.3}-${s * 0.5}-${h * 0.3}-${s} 0z" fill="${C.page}"/>
  <path d="M${s} ${h * 0.25}v${h}" stroke="${C.line}" stroke-width="3"/>
  ${lines ? [0.45, 0.6, 0.75, 0.9].map((k) => `<path d="M${s * 0.18} ${h * k}h${s * 0.6}M${s * 1.22} ${h * k}h${s * 0.6}" stroke="${C.navy}" stroke-width="${Math.max(2, w / 90)}" stroke-linecap="round" opacity=".22"/>`).join("") : ""}
</g>`;
};
const flame = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -60c18 20 26 32 26 48 0 15-12 26-26 26s-26-11-26-26c0-12 6-18 12-26 0 12 6 18 12 18-3-15 0-27 2-40z" fill="url(#fl)"/></g>`;
const defs = `<defs>
  <linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C.ember}"/><stop offset="1" stop-color="${C.orange}"/></linearGradient>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.navy}"/><stop offset=".65" stop-color="${C.navy2}"/><stop offset="1" stop-color="${C.plum}"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.orange}" stop-opacity=".55"/><stop offset="1" stop-color="${C.orange}" stop-opacity="0"/></radialGradient>
</defs>`;

// 1. herói da home: amanhecer, colinas, o livro aberto com a chama (a sarça no livro)
const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img" aria-label="Ilustração: um livro aberto com uma chama, ao amanhecer">
${defs}
<rect width="800" height="450" fill="url(#sky)"/>
${stars(60, 800, 230)}
<circle cx="560" cy="300" r="210" fill="url(#glow)"/>
<circle cx="560" cy="318" r="70" fill="${C.orange}" opacity=".9"/>
<path d="M0 330c120-40 240-46 360-20s260 30 440-30v170H0z" fill="${C.plum}"/>
<path d="M0 370c160-30 300-20 430 4s250 16 370-16v92H0z" fill="${C.navy}"/>
<ellipse cx="560" cy="398" rx="170" ry="16" fill="#000" opacity=".25"/>
${openBook(560, 300, 300)}
${flame(560, 300, 1.35)}
<g fill="${C.orange}" opacity=".8"><circle cx="520" cy="190" r="3"/><circle cx="604" cy="176" r="2.4"/><circle cx="590" cy="214" r="2"/></g>
</svg>
`;

// 2. capa da série de Advento: noite, a estrela, Belém e as velas do Advento
const advento = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img" aria-label="Ilustração: a estrela sobre Belém e as velas do Advento">
${defs}
<rect width="800" height="450" fill="url(#sky)"/>
${stars(80, 800, 300, 3)}
<circle cx="560" cy="110" r="120" fill="url(#glow)"/>
<g transform="translate(560 110)"><path d="M0 -46 9 -9 46 0 9 9 0 46 -9 9 -46 0 -9 -9z" fill="${C.gold}"/><circle r="8" fill="${C.paper}"/></g>
<path d="M560 156 470 330h180z" fill="${C.gold}" opacity=".08"/>
<g fill="${C.navy}">
  <path d="M0 330h800v120H0z"/>
  <path d="M60 330v-50h50v-20l25-18 25 18v70zM190 330v-70h60v70zM270 330v-40l30-26 30 26v40zM350 330v-90h20v-10h20v10h20v90zM440 330v-56h70v56z"/>
  <path d="M540 330v-44h40l20-20 20 20v44zM650 330v-70h44v70zM710 330v-36h60v36z"/>
</g>
<g fill="${C.orange}" opacity=".85"><rect x="78" y="296" width="9" height="12" rx="2"/><rect x="208" y="280" width="9" height="12" rx="2"/><rect x="372" y="262" width="9" height="12" rx="2"/><rect x="464" y="296" width="9" height="12" rx="2"/><rect x="666" y="282" width="9" height="12" rx="2"/></g>
<g transform="translate(110 360)">
  ${[0, 1, 2, 3].map((i) => `<rect x="${i * 46}" y="${-40 - (i % 2) * 10}" width="22" height="${70 + (i % 2) * 10}" rx="4" fill="${i === 2 ? C.paper : C.ember}"/><path d="M${i * 46 + 11} ${-48 - (i % 2) * 10}c6 6 7 10 4 14-1 2-6 2-8 0-3-4-1-8 4-14z" fill="${C.orange}"/>`).join("")}
</g>
</svg>
`;

// 3. capa da série de janeiro: dois livros (AT e NT) ligados por um arco de luz
const ligacoes = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img" aria-label="Ilustração: dois livros abertos ligados por um arco de luz">
${defs}
<rect width="800" height="450" fill="url(#sky)"/>
${stars(55, 800, 260, 11)}
<path d="M210 300C260 90 540 90 590 300" fill="none" stroke="${C.orange}" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" opacity=".9"/>
<path d="M210 300C260 120 540 120 590 300" fill="none" stroke="${C.gold}" stroke-width="2" opacity=".35"/>
<circle cx="400" cy="140" r="60" fill="url(#glow)"/>
${flame(400, 160, 0.7)}
<path d="M0 352h800v98H0z" fill="${C.navy}"/>
<ellipse cx="210" cy="372" rx="120" ry="12" fill="#000" opacity=".25"/><ellipse cx="590" cy="372" rx="120" ry="12" fill="#000" opacity=".25"/>
${openBook(210, 290, 220)}
${openBook(590, 290, 220)}
<g font-family="Georgia, serif" font-size="20" font-weight="700" fill="${C.navy}" opacity=".55" text-anchor="middle"><text x="168" y="330">א</text><text x="548" y="330">Α</text></g>
</svg>
`;

fs.mkdirSync(OUT, { recursive: true });
for (const [n, svg] of Object.entries({ "home-hero": hero, "serie-advento": advento, "serie-ligacoes": ligacoes })) fs.writeFileSync(`${OUT}/${n}.svg`, svg);
console.log("ok: 3 ilustrações em", OUT);
