import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantPage } from "@/components/AssistantPage";

export const metadata: Metadata = { title: "Knox, assistente de estudo" };

export default function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <Suspense fallback={<p className="text-muted">Carregando…</p>}>
        <AssistantPage />
      </Suspense>
    </main>
  );
}
