"use client";
// Partes interativas do "Estudo do dia": concluído, sequência, marcação na lista e progresso de leitura.
import Link from "next/link";
import { useEffect, useState } from "react";
import { dayNum, setDone, streak, todayNY, useDone } from "@/lib/devocional";
import { useAuth } from "@/lib/auth";
import { IconCheck } from "./Icons";

export function DoneButton({ date, dates }: { date: string; dates: string[] }) {
  const done = useDone();
  const { email } = useAuth();
  const [today, setToday] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => setToday(todayNY()), []);
  const isDone = done.includes(dayNum(date));
  const s = today ? streak(done, dates, today) : 0;
  return (
    <div className="rounded-2xl border border-line bg-panel p-4 text-center shadow-sm">
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await setDone(date, !isDone);
          setBusy(false);
        }}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-base font-semibold transition ${
          isDone ? "border border-accent bg-accent-soft text-accent" : "bg-accent text-bg hover:opacity-90"
        }`}
        aria-pressed={isDone}
      >
        <IconCheck className="h-5 w-5" />
        {isDone ? "Estudo concluído" : "Marcar como concluído"}
      </button>
      <p className="mt-3 text-sm text-muted">
        {s > 0 ? (
          <>
            🔥 Sequência: <b className="text-ink">{s} {s === 1 ? "dia" : "dias"}</b>
          </>
        ) : (
          "Conclua o estudo para começar sua sequência."
        )}
        {" · "}
        {email ? "salvo na sua conta" : (
          <Link href="/entrar" className="text-accent underline">
            entre para salvar em todos os aparelhos
          </Link>
        )}
      </p>
      {isDone && <p className="mt-1 text-xs text-muted">Toque de novo para desmarcar.</p>}
    </div>
  );
}

/** Chip pequeno no topo: "concluído" ou não. */
export function DoneChip({ date }: { date: string }) {
  const done = useDone();
  if (!done.includes(dayNum(date))) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
      <IconCheck className="h-3.5 w-3.5" /> concluído
    </span>
  );
}

export function ListMark({ date }: { date: string }) {
  const done = useDone();
  const [today, setToday] = useState("");
  useEffect(() => setToday(todayNY()), []);
  const ok = done.includes(dayNum(date));
  if (ok)
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-bg" title="Concluído">
        <IconCheck className="h-4 w-4" />
      </span>
    );
  if (today === date) return <span className="rounded-full bg-gold/20 px-2 py-0.5 text-xs font-semibold text-gold">hoje</span>;
  return <span className="h-7 w-7 rounded-full border-2 border-line" aria-hidden />;
}

export function ListSummary({ dates }: { dates: string[] }) {
  const done = useDone();
  const [today, setToday] = useState("");
  useEffect(() => setToday(todayNY()), []);
  const n = dates.filter((d) => done.includes(dayNum(d))).length;
  const s = today ? streak(done, dates, today) : 0;
  const hasToday = dates.includes(today);
  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      <Stat label="concluídos" value={`${n}/${dates.length}`} />
      <Stat label={s === 1 ? "dia seguido" : "dias seguidos"} value={`🔥 ${s}`} />
      {hasToday ? (
        <Link href={`/estudo-do-dia/${today}`} className="rounded-xl bg-accent p-3 text-bg">
          <span className="block text-lg font-semibold">Hoje</span>
          <span className="block text-xs opacity-90">abrir estudo</span>
        </Link>
      ) : (
        <Stat label="próximo" value={dates.find((d) => d > today)?.slice(5).split("-").reverse().join("/") || "—"} />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-3">
      <span className="block text-lg font-semibold">{value}</span>
      <span className="block text-xs text-muted">{label}</span>
    </div>
  );
}

/** Barra fina de progresso da leitura da página (em quantos % do estudo você está). */
export function ReadProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const f = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <div className="no-print fixed inset-x-0 top-0 z-40 h-1 bg-transparent" aria-hidden>
      <div className="h-full bg-gold transition-[width]" style={{ width: `${p * 100}%` }} />
    </div>
  );
}
