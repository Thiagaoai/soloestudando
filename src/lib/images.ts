// Imagens do app: só obras reais de domínio público, com a fonte registrada (nada gerado por IA).
export type Imagem = { src: string; small: string; largura: number; altura: number; titulo: string; autor: string; ano: string; acervo: string; licenca: string; fonte: string };

export const HOME_IMAGEM: Imagem = {
  src: "/images/rembrandt-profetisa-ana-1631.webp",
  small: "/images/rembrandt-profetisa-ana-1631-700.webp",
  largura: 1200,
  altura: 1505,
  titulo: "Velha lendo, provavelmente a profetisa Ana",
  autor: "Rembrandt van Rijn",
  ano: "1631",
  acervo: "Rijksmuseum, Amsterdã (SK-A-3066)",
  licenca: "Domínio público",
  fonte: "https://commons.wikimedia.org/wiki/File:Oude_lezende_vrouw,_waarschijnlijk_de_profetes_Hanna_Rijksmuseum_SK-A-3066.jpeg",
};
