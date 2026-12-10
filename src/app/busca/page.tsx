import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView } from "@/components/SearchView";

export const metadata: Metadata = { title: "Busca" };

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Busca em todos os textos</h1>
      <Suspense>
        <SearchView />
      </Suspense>
    </main>
  );
}
