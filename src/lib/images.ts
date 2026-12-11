// Lugares de imagem do app (heróis da home e capas das séries do Estudo do dia). As imagens finais vêm de outro agente
// (gerador de imagens): ele salva o arquivo em public/images/ui/ com o nome de `gerada` abaixo e muda `pronta` para true.
// Enquanto `pronta` for false, o app mostra a ilustração SVG provisória (`svg`). Lista e tamanhos: public/images/ui/README.md.
export type ImageSlot = { svg: string; gerada: string; pronta: boolean; alt: string; prompt: string };

export const IMAGES = {
  "home-hero": {
    svg: "/brand/ilustracoes/home-hero.svg",
    gerada: "/images/ui/home-hero.webp",
    pronta: false,
    alt: "Um livro aberto com uma chama, ao amanhecer",
    prompt: "Ilustração chapada, azul-marinho #16223A, brasa #E2552B e papel #FBF7F2: uma Bíblia aberta sobre a mesa ao amanhecer, com uma pequena chama sobre as páginas (a sarça que não se consome); sem texto.",
  },
  "serie:advento-2026": {
    svg: "/brand/ilustracoes/serie-advento.svg",
    gerada: "/images/ui/serie-advento-natal-2026.webp",
    pronta: false,
    alt: "A estrela sobre Belém e as velas do Advento",
    prompt: "Ilustração chapada no mesmo estilo: noite sobre Belém, uma estrela dourada, casas em silhueta e quatro velas do Advento; sem texto.",
  },
  "serie:ligacoes-2027": {
    svg: "/brand/ilustracoes/serie-ligacoes.svg",
    gerada: "/images/ui/serie-ligacoes-janeiro-2027.webp",
    pronta: false,
    alt: "Dois livros abertos ligados por um arco de luz",
    prompt: "Ilustração chapada no mesmo estilo: dois livros abertos (Antigo e Novo Testamento) ligados por um arco de luz pontilhado, com uma chama no alto; sem texto.",
  },
} satisfies Record<string, ImageSlot>;

export type ImageKey = keyof typeof IMAGES;
export const imageSrc = (k: ImageKey) => ((IMAGES[k] as ImageSlot).pronta ? IMAGES[k].gerada : IMAGES[k].svg);

/** capa da série do Estudo do dia */
export function seriesImage(serie: string): ImageKey {
  return /advento|natal/i.test(serie) ? "serie:advento-2026" : "serie:ligacoes-2027";
}
