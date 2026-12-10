import type { Metadata } from "next";
import { PlansIndex } from "@/components/Plans";

export const metadata: Metadata = { title: "Planos de leitura" };

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Planos de leitura e estudo</h1>
      <p className="mt-1 text-muted">Escolha um plano; o progresso fica salvo neste navegador. Cada leitura abre no estudo completo.</p>
      <PlansIndex />
    </main>
  );
}
