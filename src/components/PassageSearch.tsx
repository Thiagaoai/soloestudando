"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BOOKS, norm, parseReference, passageHref, formatPassage } from "@/lib/books";

export function PassageSearch({ compact = false, autoFocus = false }: { compact?: boolean; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  const suggestions = useMemo(() => {
    const t = q.trim();
    if (!t) return [];
    const r = parseReference(t);
    if (r.ok) return [{ label: formatPassage(r.passage), href: passageHref(r.passage) }];
    const key = norm(t.replace(/\d.*$/, ""));
    if (!key) return [];
    return BOOKS.filter((b) => norm(b.pt).startsWith(key) || norm(b.en).startsWith(key) || norm(b.abbr) === key)
      .slice(0, 6)
      .map((b) => ({ label: b.pt, href: `/estudo/${b.slug}/1` }));
  }, [q]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = q.trim();
    if (!t) return;
    const r = parseReference(t);
    if (!r.ok) {
      // o livro existe mas o capítulo não: mostra o erro; qualquer outra coisa (palavra, G5055, lema) vai para a busca
      if (/ tem \d+ cap/.test(r.error)) {
        setError(r.error);
        return;
      }
      setError(null);
      setQ("");
      router.push(`/busca?q=${encodeURIComponent(t)}`);
      return;
    }
    setError(null);
    setQ("");
    router.push(passageHref(r.passage));
  }

  return (
    <form onSubmit={submit} className="relative">
      <input
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => {
          setQ(e.target.value);
          setError(null);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        placeholder={compact ? "Passagem ou palavra: Jo 3:16, graça, G5055…" : "Digite uma passagem ou palavra — ex.: Jo 3:16, Rm 8:28-30, graça, G5055"}
        aria-label="Buscar passagem ou palavra"
        className={`w-full rounded-lg border border-line bg-panel px-3 outline-none ring-accent/30 placeholder:text-muted/70 focus:ring-2 ${
          compact ? "py-1.5 text-sm" : "py-3 text-lg"
        }`}
      />
      {error && <p className="absolute left-0 top-full z-40 mt-1 rounded bg-accent px-2 py-1 text-xs text-bg">{error}</p>}
      {focused && !error && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-lg border border-line bg-panel shadow-lg">
          {suggestions.map((s) => (
            <li key={s.href}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setQ("");
                  router.push(s.href);
                }}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-accent-soft"
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
