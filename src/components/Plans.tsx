"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PLANS, morningEvening } from "@/data/plans";
import { getLibToc } from "@/lib/data";
import { loadPlan, savePlan, type Progress } from "@/lib/plans";

// progresso salvo localmente e, com login, na conta (src/lib/plans.ts)
const load = loadPlan;
const save = (id: string, p: Progress | null) => void savePlan(id, p);
const dayIndex = (start: string) => Math.floor((Date.now() - new Date(start).getTime()) / 86400000) + 1;

function DailySpurgeon() {
  const [me, setMe] = useState<{ morning: number; evening: number } | null>(null);
  useEffect(() => {
    getLibToc("manha-e-noite").then((t) => setMe(morningEvening(t)));
  }, []);
  if (!me || me.morning < 0) return null;
  return (
    <div className="rounded-xl border border-gold/50 bg-hl/30 p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-gold">Devocional de hoje</div>
      <p className="font-serif">C. H. Spurgeon — <i>Manhã e Noite</i></p>
      <div className="mt-1 flex gap-3 text-sm">
        <Link href={`/biblioteca/manha-e-noite/${me.morning}`} className="text-accent hover:underline">☀ Manhã</Link>
        <Link href={`/biblioteca/manha-e-noite/${me.evening}`} className="text-accent hover:underline">☾ Noite</Link>
      </div>
    </div>
  );
}

export function PlansIndex() {
  const [prog, setProg] = useState<Record<string, Progress | null>>({});
  useEffect(() => {
    const r = () => setProg(Object.fromEntries(PLANS.map((p) => [p.id, load(p.id)])));
    r();
    window.addEventListener("br-plans", r);
    return () => window.removeEventListener("br-plans", r);
  }, []);
  return (
    <div className="mt-4 space-y-4">
      <DailySpurgeon />
      <div className="grid gap-2 sm:grid-cols-2">
        {PLANS.map((p) => {
          const g = prog[p.id];
          return (
            <Link key={p.id} href={`/planos/${p.id}`} className="rounded-lg border border-line bg-panel p-3 hover:border-accent">
              <div className="font-serif font-semibold">{p.nome}</div>
              <p className="text-xs text-muted">{p.descricao}</p>
              <div className="mt-1 text-xs">
                {g ? (
                  <span className="text-accent">
                    Em andamento: {g.done.length}/{p.dias} dias ({Math.round((g.done.length / p.dias) * 100)}%)
                  </span>
                ) : (
                  <span className="text-muted">{p.dias} dias</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function PlanView({ id }: { id: string }) {
  const plan = PLANS.find((p) => p.id === id);
  const days = useMemo(() => plan?.build() || [], [plan]);
  const [prog, setProg] = useState<Progress | null>(null);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    const r = () => setProg(load(id));
    r();
    window.addEventListener("br-plans", r);
    return () => window.removeEventListener("br-plans", r);
  }, [id]);
  if (!plan) return <p className="text-muted">Plano não encontrado.</p>;
  const update = (p: Progress | null) => {
    save(id, p);
    setProg(p);
  };
  const today = prog ? Math.min(dayIndex(prog.start), plan.dias) : 1;
  const toggle = (d: number) => prog && update({ ...prog, done: prog.done.includes(d) ? prog.done.filter((x) => x !== d) : [...prog.done, d] });
  const visible = showAll ? days : days.filter((d) => Math.abs(d.day - today) <= 3 || (prog && !prog.done.includes(d.day) && d.day < today));
  return (
    <div>
      <p className="text-sm text-muted"><Link href="/planos" className="hover:underline">Planos</Link></p>
      <h1 className="font-serif text-3xl font-semibold">{plan.nome}</h1>
      <p className="text-muted">{plan.descricao}</p>
      {!prog ? (
        <button onClick={() => update({ start: new Date().toISOString().slice(0, 10), done: [] })} className="mt-4 rounded-lg bg-accent px-4 py-2 text-bg">
          Começar hoje
        </button>
      ) : (
        <div className="mt-3 rounded-lg border border-line bg-panel p-3 text-sm">
          Iniciado em {new Date(prog.start).toLocaleDateString("pt-BR")} · hoje é o dia <b>{today}</b> · {prog.done.length} de {plan.dias} concluídos
          <div className="mt-2 h-2 overflow-hidden rounded bg-accent-soft">
            <div className="h-full bg-accent" style={{ width: `${(prog.done.length / plan.dias) * 100}%` }} />
          </div>
          <button onClick={() => confirm("Reiniciar o plano?") && update(null)} className="mt-2 text-xs text-muted underline">Reiniciar</button>
        </div>
      )}
      <ul className="mt-4 space-y-1.5">
        {visible.map((d) => (
          <li key={d.day} className={`flex items-start gap-2 rounded-lg border p-2 ${d.day === today && prog ? "border-accent bg-accent-soft/50" : "border-line bg-panel"}`}>
            <input type="checkbox" disabled={!prog} checked={!!prog?.done.includes(d.day)} onChange={() => toggle(d.day)} className="mt-1" aria-label={`Dia ${d.day} concluído`} />
            <div>
              <div className="text-xs text-muted">Dia {d.day}{d.day === today && prog ? " · hoje" : ""}</div>
              <div className="flex flex-wrap gap-x-3 text-sm">
                {d.readings.map((r) => (
                  <Link key={r.label} href={r.href} className="text-accent hover:underline">{r.label}</Link>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <button onClick={() => setShowAll(!showAll)} className="mt-3 text-sm text-accent hover:underline">
        {showAll ? "Mostrar só os próximos dias" : `Mostrar todos os ${plan.dias} dias`}
      </button>
    </div>
  );
}
