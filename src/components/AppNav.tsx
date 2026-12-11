"use client";
// Navegação do celular: barra fixa embaixo (Ler, Buscar, Meu estudo, Mais) e a folha "Mais".
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BOOK_BY_ID } from "@/lib/books";
import { useHistory } from "@/lib/history";
import { useT } from "@/lib/i18n";
import { IconAsk, IconBook, IconBookmark, IconClose, IconMore, IconSearch, IconDownload, IconSunrise } from "./Icons";
import { LangSelect, useTheme } from "./Header";

const MORE = [
  { href: "/estudo-do-dia/lista", label: "Estudos do dia", sub: "Todos os dias e sua sequência" },
  { href: "/livros", label: "Livros da Bíblia", sub: "Introdução e capítulos" },
  { href: "/temas", label: "Temas", sub: "Doutrinas reformadas" },
  { href: "/confissoes", label: "Confissões e catecismos", sub: "Westminster, Heidelberg, 1689…" },
  { href: "/biblioteca", label: "Biblioteca", sub: "Calvino, Owen, Bunyan…" },
  { href: "/planos", label: "Planos de leitura", sub: "Bíblia em 1 ano e outros" },
  { href: "/pessoas", label: "Pessoas", sub: "Quem é quem" },
  { href: "/lugares", label: "Lugares e mapa", sub: "Geografia bíblica" },
  { href: "/linha-do-tempo", label: "Cronologia", sub: "Linha do tempo" },
  { href: "/fontes", label: "Fontes e licenças", sub: "De onde vem cada texto" },
];

export function BottomNav() {
  const path = usePathname() || "/";
  const hist = useHistory();
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [path]);
  const last = hist[0];
  const readHref = last && BOOK_BY_ID[last.book] ? `/estudo/${BOOK_BY_ID[last.book].slug}/${last.chapter}${last.v ? `?v=${last.v}` : ""}` : "/estudo/joao/1";
  const items = [
    { key: "ler", href: readHref, label: "Ler", Icon: IconBook, active: (path.startsWith("/estudo/") || path === "/estudo") || path.startsWith("/livros") },
    { key: "dia", href: "/estudo-do-dia", label: "Estudo do dia", Icon: IconSunrise, active: path.startsWith("/estudo-do-dia") },
    { key: "buscar", href: "/busca", label: "Buscar", Icon: IconSearch, active: path.startsWith("/busca") || path.startsWith("/lexico") },
    {
      key: "perguntar",
      // abre o assistente no último versículo lido (ou em Jo 1:1)
      href: last && BOOK_BY_ID[last.book] ? `/estudo/${BOOK_BY_ID[last.book].slug}/${last.chapter}?v=${last.v || 1}&aba=perguntar` : "/estudo/joao/1?v=1&aba=perguntar",
      label: "Perguntar",
      Icon: IconAsk,
      active: false,
    },
    { key: "meu", href: "/meu-estudo", label: "Meu estudo", Icon: IconBookmark, active: path.startsWith("/meu-estudo") || path.startsWith("/notas") || path.startsWith("/entrar") },
  ];
  return (
    <>
      <nav
        aria-label="Navegação principal"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur xl:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-6">
          {items.map(({ key, href, label, Icon, active }) => (
            <Link key={key} href={href} className={`flex flex-col items-center gap-0.5 whitespace-nowrap py-2 text-[10.5px] tracking-tight ${active ? "font-semibold text-accent" : "text-muted"}`} aria-current={active ? "page" : undefined}>
              <Icon className="h-6 w-6" />
              {label}
            </Link>
          ))}
          <button onClick={() => setMore(true)} className={`flex flex-col items-center gap-0.5 py-2 text-[10.5px] ${more ? "font-semibold text-accent" : "text-muted"}`} aria-expanded={more}>
            <IconMore className="h-6 w-6" />
            Mais
          </button>
        </div>
      </nav>
      {more && <MoreSheet onClose={() => setMore(false)} />}
    </>
  );
}

function MoreSheet({ onClose }: { onClose: () => void }) {
  const [dark, toggle] = useTheme();
  const t = useT();
  return (
    <div className="no-print fixed inset-0 z-50 xl:hidden" role="dialog" aria-label="Mais">
      <button className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Fechar" />
      <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-panel px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl">
        <div className="mb-2 flex items-center">
          <span className="mx-auto h-1.5 w-10 rounded-full bg-line" />
        </div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Mais</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted hover:bg-accent-soft" aria-label="Fechar">
            <IconClose className="h-5 w-5" />
          </button>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {MORE.map((m) => (
            <li key={m.href}>
              <Link href={m.href} onClick={onClose} className="block h-full rounded-xl border border-line bg-bg px-3 py-2.5 hover:border-accent">
                <span className="block font-medium">{m.label}</span>
                <span className="block text-xs text-muted">{m.sub}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/instalar" onClick={onClose} className="flex h-full items-center gap-2 rounded-xl border border-accent/40 bg-accent-soft px-3 py-2.5 font-medium text-accent">
              <IconDownload className="h-5 w-5" /> Instalar app
            </Link>
          </li>
        </ul>
        <div className="mt-4 flex items-center gap-3 border-t border-line pt-3 text-sm">
          <span className="text-muted">{t("language")}</span>
          <LangSelect className="!py-1.5 !text-sm" />
          <button onClick={toggle} className="ml-auto rounded-lg border border-line px-3 py-1.5">
            {dark ? "☀︎ Tema claro" : "☾ Tema escuro"}
          </button>
        </div>
      </div>
    </div>
  );
}
