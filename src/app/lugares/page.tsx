import type { Metadata } from "next";
import { PlacesIndex } from "@/components/meta/PlacesBrowser";

export const metadata: Metadata = { title: "Lugares bíblicos" };

export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Lugares bíblicos</h1>
      <p className="mb-4 mt-1 text-muted">1.296 lugares identificados, com coordenadas, todas as menções e o dicionário de Easton.</p>
      <PlacesIndex />
    </main>
  );
}
