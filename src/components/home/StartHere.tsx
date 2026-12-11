"use client";
// Home: "Comece aqui" — três caminhos claros: o Estudo do dia, continuar de onde parou e perguntar ao Knox.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BOOK_BY_ID, formatPassage, passageHref } from "@/lib/books";
import { useHistory } from "@/lib/history";
import { DEV_INDEX, fmtShort } from "@/lib/devocional-data";
import { dayNum, streak, todayNY, useDone } from "@/lib/devocional";
import { seriesImage } from "@/lib/images";
import { Illustration } from "../Illustration";
import { KnoxAvatar } from "../Brand";
import { IconCheck, IconHistory, IconSunrise } from "../Icons";

const KNOX_SUGESTOES = ["O que significa “está consumado” em Jo 19:30?", "Explique Rm 8:28 de forma simples", "Por que Hebreus 7 fala de Melquisedeque?"];

function ago(iso: string) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 2) return "agora há pouco";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
}

function TodayCard() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayNY()), []);
  const done = useDone();
  const dates = DEV_INDEX.map((x) => x.date);
  // hoje, ou o mais recente antes de hoje, ou o primeiro (antes da série começar)
  const item = today ? [...DEV_INDEX].reverse().find((x) => x.date <= today) || DEV_INDEX[0] : DEV_INDEX[0];
  const isToday = item.date === today;
  const ok = done.includes(dayNum(item.date));
  const st = today ? streak(done, dates, today) : 0;
  return (
    <Link
      href={isToday ? "/estudo-do-dia" : `/estudo-do-dia/${item.date}`}
      className="rise group relative flex min-h-[15rem] flex-col justify-end overflow-hidden rounded-3xl bg-navy text-[#fbf7f2] shadow-[0_10px_30px_rgba(22,34,58,0.25)] lg:row-span-2 lg:min-h-full"
    >
      <Illustration k={seriesImage(item.serie)} decorative className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-[1.03]" />
      <span className="absolute inset-0 bg-gradient-to-t from-[#0b111d] via-[#0b111d]/70 to-transparent" aria-hidden />
      <span className="relative p-5 sm:p-6">
        <span className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#f7a440]">
          <IconSunrise className="h-4 w-4" /> Estudo do dia {today && !isToday && `· ${fmtShort(item.date)}`}
        </span>
        <span className="mt-2 block font-serif text-3xl font-extrabold leading-tight tracking-tight">{item.titulo}</span>
        <span className="mt-1 block text-sm opacity-90">
          {item.rotulo} · cerca de 20 min · leitura, original, contexto, tradição, devocional e música
        </span>
        <span className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-ember px-4 py-2 font-semibold text-white group-hover:opacity-95">{ok ? "Rever o estudo" : "Começar"} →</span>
          {ok && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5">
              <IconCheck className="h-4 w-4" /> feito
            </span>
          )}
          {st > 0 && <span className="rounded-full bg-white/15 px-3 py-1.5">🔥 {st} {st === 1 ? "dia" : "dias"} seguidos</span>}
        </span>
      </span>
    </Link>
  );
}

function ContinueCard() {
  const hist = useHistory().filter((h) => BOOK_BY_ID[h.book]);
  const last = hist[0];
  if (!last)
    return (
      <Link href="/estudo/joao/1" className="rise flex items-center gap-4 rounded-3xl border border-line bg-panel p-5 shadow-sm transition hover:border-accent" style={{ animationDelay: "60ms" }}>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
          <IconHistory className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold uppercase tracking-wide text-muted">Primeira vez aqui?</span>
          <span className="block font-serif text-xl font-extrabold tracking-tight">Comece pelo Evangelho de João</span>
          <span className="block text-sm text-muted">Toque em qualquer palavra para ver o grego por trás dela.</span>
        </span>
        <span aria-hidden>→</span>
      </Link>
    );
  const p = (h: typeof last) => ({ book: BOOK_BY_ID[h.book], chapter: h.chapter, vStart: h.v });
  return (
    <div className="rise rounded-3xl border border-line bg-panel p-5 shadow-sm" style={{ animationDelay: "60ms" }}>
      <Link href={passageHref(p(last))} className="group flex items-center gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
          <IconHistory className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold uppercase tracking-wide text-muted">Continuar de onde parou · {ago(last.t)}</span>
          <span className="block font-serif text-xl font-extrabold tracking-tight group-hover:text-accent">{formatPassage(p(last))}</span>
        </span>
        <span className="rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-bg">Abrir →</span>
      </Link>
      {hist.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3 text-sm">
          <span className="mr-1 text-xs text-muted">Antes:</span>
          {hist.slice(1, 4).map((h) => (
            <Link key={`${h.book}${h.chapter}`} href={passageHref(p(h))} className="rounded-full border border-line px-2.5 py-0.5 hover:border-accent hover:text-accent">
              {formatPassage(p(h), true)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function KnoxCard() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const go = (text: string) => router.push(text.trim() ? `/assistente?q=${encodeURIComponent(text.trim())}` : "/assistente");
  return (
    <div className="rise rounded-3xl border-2 border-accent/30 bg-panel p-5 shadow-sm" style={{ animationDelay: "120ms" }}>
      <div className="flex items-center gap-3">
        <KnoxAvatar mood="saudacao" size={60} animate />
        <span className="min-w-0">
          <span className="block font-serif text-xl font-extrabold tracking-tight">Pergunte ao Knox</span>
          <span className="block text-sm text-muted">Responde com o original, os léxicos, os comentários e as confissões do app — e mostra a fonte.</span>
        </span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className="mt-3 flex gap-2"
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sua pergunta sobre a Bíblia…" className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 py-2.5 text-base" aria-label="Sua pergunta ao Knox" />
        <button className="shrink-0 rounded-xl bg-ember px-4 py-2.5 font-semibold text-white">Perguntar</button>
      </form>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {KNOX_SUGESTOES.map((s) => (
          <button key={s} onClick={() => go(s)} className="rounded-full bg-accent-soft/70 px-2.5 py-1 text-left text-xs text-ink hover:bg-accent-soft">
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

export function StartHere() {
  return (
    <section aria-labelledby="comece" className="mt-8">
      <h2 id="comece" className="mb-3 font-serif text-2xl font-extrabold tracking-tight">
        Comece aqui
      </h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <TodayCard />
        <ContinueCard />
        <KnoxCard />
      </div>
    </section>
  );
}
