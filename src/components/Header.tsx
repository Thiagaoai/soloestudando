"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PassageSearch } from "./PassageSearch";

const NAV = [
  { href: "/livros", label: "Livros" },
  { href: "/temas", label: "Temas" },
  { href: "/confissoes", label: "Confissões" },
  { href: "/biblioteca", label: "Biblioteca" },
  { href: "/pessoas", label: "Pessoas" },
  { href: "/linha-do-tempo", label: "Cronologia" },
  { href: "/planos", label: "Planos" },
  { href: "/busca", label: "Busca" },
  { href: "/notas", label: "Notas" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const d = !dark;
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    try {
      localStorage.setItem("br-theme", d ? "dark" : "light");
    } catch {}
  };
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-serif text-lg font-semibold text-accent">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded bg-accent text-sm text-bg">
            ✠
          </span>
          <span className="hidden sm:inline">Bíblia Reformada</span>
        </Link>
        <div className="min-w-0 flex-1">
          <PassageSearch compact />
        </div>
        <nav className="hidden items-center gap-0.5 xl:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded px-2.5 py-1.5 text-sm text-muted hover:bg-accent-soft hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={toggle}
          className="rounded px-2 py-1.5 text-sm text-muted hover:bg-accent-soft"
          aria-label="Alternar tema claro/escuro"
          title="Tema claro/escuro"
        >
          {dark ? "☀︎" : "☾"}
        </button>
        <button className="rounded px-2 py-1.5 text-muted xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          ☰
        </button>
      </div>
      {open && (
        <nav className="flex flex-wrap gap-1 border-t border-line px-4 py-2 xl:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="rounded px-3 py-1.5 text-sm hover:bg-accent-soft">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
