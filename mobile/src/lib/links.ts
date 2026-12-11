// Links internos do site (hrefs nos JSON do Estudo do dia e dos planos) abertos no app:
// /estudo/<livro>/<cap>?v=16 → leitor nativo; o resto → o site dentro do app (WebView).
import { router } from "expo-router";
import { BOOK_BY_SLUG } from "./books";

export function openSiteHref(href: string) {
  const m = href.match(/^\/estudo\/([^/?#]+)\/(\d+)(?:\?v=(\d+)(?:-(\d+))?)?/);
  if (m && BOOK_BY_SLUG[m[1]]) {
    router.push({ pathname: "/ler/[livro]/[cap]", params: { livro: m[1], cap: m[2], v: m[3] || "" } });
    return;
  }
  router.push({ pathname: "/site", params: { path: href } });
}
