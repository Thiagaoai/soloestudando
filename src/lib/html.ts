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
