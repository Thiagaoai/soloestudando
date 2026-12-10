"use client";
// Pronúncia (síntese de voz do navegador, sem custo) e links para o Logos (ref.ly, abre o app instalado).
import { useState } from "react";
import type { Book } from "@/lib/books";
import { stripCantillation } from "@/lib/words";
import { useT } from "@/lib/i18n";

function pickVoice(prefix: string) {
  const vs = typeof speechSynthesis !== "undefined" ? speechSynthesis.getVoices() : [];
  return vs.find((v) => v.lang.toLowerCase().startsWith(prefix)) || null;
}

/** Ouve a palavra: voz grega/hebraica do aparelho lendo o original; sem ela, a transliteração. */
export function Pronounce({ text, translit, lang }: { text: string; translit: string; lang: "he" | "gr" }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  if (typeof window !== "undefined" && !("speechSynthesis" in window)) return null;
  const speak = (e: React.MouseEvent) => {
    e.stopPropagation();
    const synth = window.speechSynthesis;
    synth.cancel();
    const voice = pickVoice(lang === "he" ? "he" : "el");
    const u = new SpeechSynthesisUtterance(voice ? (lang === "he" ? stripCantillation(text).replace(/[֑-ֽ֯׀׃]/g, "") : text) : translit.replace(/[.\-ʼʾʿ']/g, ""));
    if (voice) u.voice = voice;
    u.lang = voice?.lang || (lang === "he" ? "he-IL" : "el-GR");
    u.rate = 0.8;
    u.onend = u.onerror = () => setBusy(false);
    setBusy(true);
    synth.speak(u);
  };
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={speak}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && speak(e as unknown as React.MouseEvent)}
      className={`cursor-pointer rounded px-1 text-sm ${busy ? "text-accent" : "text-muted"} hover:text-accent`}
      aria-label={t("listen")}
      title={t("listen")}
    >
      🔊
    </span>
  );
}

const SONG = /^Song/;
/** nome do livro no formato aceito pelo ref.ly ("John", "1Kings", "Song") */
export const logosBook = (b: Book) => (SONG.test(b.en) ? "Song" : b.en.replace(/\s+/g, ""));
export const logosPassage = (b: Book, ch: number, v1?: number, v2?: number) =>
  `https://ref.ly/logosref/Bible.${logosBook(b)}${ch}${v1 ? `.${v1}${v2 && v2 !== v1 ? `-${v2}` : ""}` : ""}`;
/** verbete pelo lema (headword) num recurso do Logos: bdag, hal (HALOT), louwnida, tdnt */
export const logosHeadword = (res: string, lemma: string) => `https://ref.ly/logosres/${res}?hw=${encodeURIComponent(lemma)}`;

export function LogosLexButtons({ lemma, lang }: { lemma: string; lang: "he" | "gr" }) {
  const t = useT();
  const res = lang === "gr" ? [["bdag", "BDAG"], ["louwnida", "Louw-Nida"], ["tdnt", "TDNT"]] : [["hal", "HALOT"]];
  return (
    <div className="flex flex-wrap items-center gap-1 text-xs">
      <span className="text-muted">{t("openInLogos")}:</span>
      {res.map(([id, label]) => (
        <a key={id} href={logosHeadword(id, lemma)} target="_blank" rel="noreferrer" className="rounded-full border border-line px-2 py-0.5 hover:bg-accent-soft hover:text-accent">
          {label} ↗
        </a>
      ))}
    </div>
  );
}
