"use client";
// Ações grandes do versículo: Anotar, Destacar, Knox (assistente), Copiar, Compartilhar, com aviso de onde ficou salvo.
import Link from "next/link";
import { useState } from "react";
import { HL_COLORS, setHighlight, useHighlights } from "@/lib/highlights";
import { useAuth } from "@/lib/auth";
import { KnoxAvatar } from "@/components/Brand";
import { IconCopy, IconHighlighter, IconPen, IconShare } from "@/components/Icons";

type Props = {
  bookId: string;
  chapter: number;
  vStart: number;
  vEnd: number;
  label: string;
  href: string;
  text: () => string;
  onNote: () => void;
  onAsk: () => void;
};

export function SavedWhere({ what }: { what: string }) {
  const { email } = useAuth();
  return email ? (
    <span>
      {what} na sua conta ✓
    </span>
  ) : (
    <span>
      {what} só neste aparelho ·{" "}
      <Link href="/entrar" className="font-medium text-accent underline">
        Entrar
      </Link>{" "}
      para guardar na conta
    </span>
  );
}

const VerseButton = ({ onClick, active, children, label }: { onClick: () => void; active?: boolean; children: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] ${active ? "bg-accent-soft text-accent" : "text-ink hover:bg-accent-soft/60"}`}
  >
    {children}
    {label}
  </button>
);

export function VerseActions(p: Props) {
  const [hlOpen, setHlOpen] = useState(false);
  const [status, setStatus] = useState<React.ReactNode>(null);
  const hl = useHighlights();
  const verses = Array.from({ length: p.vEnd - p.vStart + 1 }, (_, i) => p.vStart + i);
  const current = hl[`${p.bookId}.${p.chapter}.${p.vStart}`];
  const flash = (n: React.ReactNode) => {
    setStatus(n);
    setTimeout(() => setStatus(null), 4000);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${p.text()}\n${location.origin}${p.href}`);
      flash("Copiado ✓");
    } catch {
      flash("Não foi possível copiar neste navegador.");
    }
  };
  const share = async () => {
    const url = `${location.origin}${p.href}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: p.label, text: p.text(), url });
      } catch {}
    } else {
      await navigator.clipboard.writeText(url).catch(() => {});
      flash("Link copiado ✓");
    }
  };
  return (
    <div className="no-print border-b border-line px-2 pb-1.5 pt-1">
      <div className="grid grid-cols-5 gap-1">
        <VerseButton onClick={p.onNote} label="Anotar">
          <IconPen className="h-5 w-5" />
        </VerseButton>
        <VerseButton onClick={() => setHlOpen(!hlOpen)} active={hlOpen || !!current} label="Destacar">
          <IconHighlighter className="h-5 w-5" />
        </VerseButton>
        <VerseButton onClick={p.onAsk} label="Knox">
          <KnoxAvatar size={22} alt="" />
        </VerseButton>
        <VerseButton onClick={copy} label="Copiar">
          <IconCopy className="h-5 w-5" />
        </VerseButton>
        <VerseButton onClick={share} label="Compartilhar">
          <IconShare className="h-5 w-5" />
        </VerseButton>
      </div>
      {hlOpen && (
        <div className="mt-1.5 flex items-center justify-center gap-2">
          {Object.entries(HL_COLORS).map(([name, c]) => (
            <button
              key={name}
              aria-label={`Destacar: ${name}`}
              onClick={async () => {
                await setHighlight(p.bookId, p.chapter, verses, name);
                setHlOpen(false);
                flash(<SavedWhere what="Destaque salvo" />);
              }}
              className={`h-8 w-8 rounded-full border-2 ${current === name ? "border-ink" : "border-black/10"}`}
              style={{ background: c }}
            />
          ))}
          <button
            aria-label="Remover destaque"
            onClick={async () => {
              await setHighlight(p.bookId, p.chapter, verses, null);
              setHlOpen(false);
              flash("Destaque removido");
            }}
            className="rounded-md border border-line px-2.5 py-1 text-xs text-muted"
          >
            sem cor
          </button>
        </div>
      )}
      {status && (
        <p role="status" className="mt-1 text-center text-xs text-muted">
          {status}
        </p>
      )}
    </div>
  );
}
