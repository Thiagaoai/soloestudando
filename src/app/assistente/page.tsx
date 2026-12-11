import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantPage } from "@/components/AssistantPage";

export const metadata: Metadata = { title: "Knox, assistente de estudo" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-14">
      <Suspense fallback={<p className="text-muted">Carregando…</p>}>
        <AssistantPage />
      </Suspense>
    </main>
  );
}
