import { parseStepRef, passageHref, stepRefLabel } from "./books";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Converte o HTML simples dos léxicos STEPBible (b, i, br, ref='Mat.5.43') em HTML seguro,
 * transformando as referências em links para o estudo.
 */
export function lexHtml(src: string): string {
  if (!src) return "";
  // 1) extrai refs (podem estar aninhadas mal-formadas; usamos só a mais interna)
  let s = src.replace(/<ref='([^']+)'>([\s\S]*?)<\/ref>/g, (_m, ref: string, label: string) => `\u0001${ref}\u0002${label.replace(/<[^>]+>/g, "")}\u0003`);
  // 2) quebra de linha e formatação permitida
  s = s
    .replace(/<span class="heb">/g, "\u0010")
    .replace(/<\/span>/g, "\u0011")
    .replace(/<b class="stem">/g, "\u0012");
  s = s.replace(/<br\s*\/?>/gi, "\u0004").replace(/<(\/?)(b|i)>/gi, "\u0005$1$2\u0006").replace(/<re>|<\/re>/gi, "\u0004");
  // 3) remove o resto e escapa
  s = esc(s.replace(/<[^>]*>/g, ""));
  // 4) restaura
  s = s
    .replace(/\u0004/g, "<br/>")
    .replace(/\u0005(\/?)(b|i)\u0006/gi, "<$1$2>")
    .replace(/__(\d+|[IVX]+|\([a-z]\))\.?/g, "<b>$1</b>")
    .replace(/\u0010/g, '<span class="heb">')
    .replace(/\u0011/g, "</span>")
    .replace(/\u0012/g, '<b class="stem">');
  s = s.replace(/\u0001([^\u0002]*)\u0002([^\u0003]*)\u0003/g, (_m, ref: string, label: string) => {
    const first = ref.split(/[;,]\s*/)[0].trim();
    const p = parseStepRef(first.replace(/:/g, "."));
    if (!p) return label;
    return `<a href="${passageHref(p)}">${esc(stepRefLabel(first))}</a>`;
  });
  return s;
}

/** Texto simples -> parágrafos HTML seguros */
export function paragraphs(text: string): string {
  return text
    .split(/\n{1,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p)}</p>`)
    .join("");
}

/** Markdown simples (negrito, itálico, citação, parágrafos) -> HTML seguro */
export function miniMarkdown(md: string): string {
  const unent = md.replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");
  return unent
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const quote = p.startsWith(">");
      let h = esc(p.replace(/^>\s?/gm, ""));
      h = h.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>").replace(/\n/g, " ");
      return quote ? `<blockquote>${h}</blockquote>` : `<p>${h}</p>`;
    })
    .join("");
}

/** Realça e transforma em link as referências bíblicas em textos ingleses antigos ("Rom. viii. 28", "John 3:16"). */
export function linkifyRefs(text: string, toHref: (book: string, c: number, v: number) => string | null): string {
  const s = esc(text);
  return s.replace(
    /\b((?:[1-3]|I{1,3})\s?)?([A-Z][a-z]{1,12})\.?\s+([0-9]{1,3}|[ivxlc]{1,8})[.:,]\s?([0-9]{1,3})(?:\s?[-–]\s?[0-9]{1,3})?/g,
    (m, num, bk, c, v) => {
      const href = toHref(`${(num || "").trim()}${bk}`, /\d/.test(c) ? +c : romanToInt(c), +v);
      return href ? `<a href="${href}">${m}</a>` : m;
    },
  );
}

export function romanToInt(s: string) {
  const R: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100 };
  let n = 0,
    prev = 0;
  for (const ch of s.toLowerCase().split("").reverse()) {
    const v = R[ch] || 0;
    n += v < prev ? -v : v;
    prev = Math.max(prev, v);
  }
  return n;
}
