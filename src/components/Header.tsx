"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PassageSearch } from "./PassageSearch";
import { LANGS, useLang, useT, DEFAULT_VERSION } from "@/lib/i18n";
import { usePrefs } from "@/lib/prefs";
import { signOut, useAuth } from "@/lib/auth";
import { IconAsk, IconUser } from "./Icons";

// navegação do computador (no celular, a barra de baixo e o "Mais" cuidam disso)
const NAV = [
  { href: "/livros", label: "navBooks" },
  { href: "/temas", label: "navTopics" },
  { href: "/confissoes", label: "navConfessions" },
  { href: "/biblioteca", label: "navLibrary" },
  { href: "/pessoas", label: "navPeople" },
  { href: "/linha-do-tempo", label: "navTimeline" },
  { href: "/planos", label: "navPlans" },
  { href: "/busca", label: "navSearch" },
];

export function useTheme(): [boolean, () => void] {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const d = !document.documentElement.classList.contains("dark");
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    try {
      localStorage.setItem("br-theme", d ? "dark" : "light");
    } catch {}
  };
  return [dark, toggle];
}

export function LangSelect({ className = "" }: { className?: string }) {
  const t = useT();
  const [lang, setLang] = useLang();
  const [, setPrefs] = usePrefs();
  return (
    <select
      value={lang}
      onChange={(e) => {
        const l = e.target.value as "pt" | "en" | "es";
        setLang(l);
        setPrefs({ readVersion: DEFAULT_VERSION[l] });
      }}
      className={`rounded border border-line bg-panel px-1 py-1 text-xs ${className}`}
      aria-label={t("language")}
      title={t("language")}
    >
      {LANGS.map((l) => (
        <option key={l.id} value={l.id}>
          {l.short}
        </option>
      ))}
    </select>
  );
}

/** "Entrar" para quem não está logado; ícone da conta (e-mail, Meu estudo, Sair) para quem está. */
export function AccountButton() {
  const { ready, email } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  if (!ready) return <span className="h-9 w-[4.5rem] shrink-0" aria-hidden />;
  if (!email)
    return (
      <Link href="/entrar" className="shrink-0 rounded-full bg-accent px-3.5 py-1.5 text-sm font-medium text-bg hover:opacity-90">
        Entrar
      </Link>
    );
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen(!open)}
        aria-label={`Conta: ${email}`}
        aria-expanded={open}
        className="grid h-9 w-9 place-items-center rounded-full bg-accent-soft font-semibold uppercase text-accent ring-1 ring-accent/30"
      >
        {email[0]}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-64 rounded-xl border border-line bg-panel p-2 text-sm shadow-lg">
          <div className="flex items-center gap-2 border-b border-line px-2 pb-2">
            <IconUser className="h-5 w-5 text-muted" />
            <span className="min-w-0 truncate" title={email}>
              {email}
            </span>
          </div>
          <Link href="/meu-estudo" onClick={() => setOpen(false)} className="mt-1 block rounded-lg px-2 py-2 hover:bg-accent-soft">
            Meu estudo
          </Link>
          <button
            onClick={async () => {
              setOpen(false);
              await signOut();
            }}
            className="block w-full rounded-lg px-2 py-2 text-left hover:bg-accent-soft"
          >
            Sair
          </button>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const t = useT();
  const [dark, toggle] = useTheme();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-serif text-lg font-semibold text-accent" aria-label="Bíblia Reformada, início">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-sm text-bg">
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
              {t(n.label)}
            </Link>
          ))}
          <Link href="/estudo-do-dia" className="rounded px-2.5 py-1.5 text-sm font-medium text-accent hover:bg-accent-soft">
            Estudo do dia
          </Link>
          <Link href="/meu-estudo" className="rounded px-2.5 py-1.5 text-sm font-medium text-accent hover:bg-accent-soft">
            Meu estudo
          </Link>
        </nav>
        {/* Knox, o assistente, sempre à vista no computador (no celular está na barra de baixo) */}
        <Link href="/assistente" className="hidden shrink-0 items-center gap-1.5 rounded-full border border-accent/50 px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent-soft lg:flex">
          <IconAsk className="h-4 w-4" /> Knox
        </Link>
        <LangSelect className="hidden lg:block" />
        <button onClick={toggle} className="hidden rounded px-2 py-1.5 text-sm text-muted hover:bg-accent-soft lg:block" aria-label={t("theme")} title={t("theme")}>
          {dark ? "☀︎" : "☾"}
        </button>
        <AccountButton />
      </div>
    </header>
  );
}
