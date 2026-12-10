import Link from "next/link";
import type { Metadata } from "next";
import { PeopleIndex } from "@/components/meta/PeopleBrowser";

export const metadata: Metadata = { title: "Pessoas da Bíblia" };

export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Pessoas da Bíblia</h1>
      <p className="mb-4 mt-1 text-muted">Quem é quem: 3.068 pessoas, com genealogia, linha do tempo e todas as aparições. Veja também os{" "}
        <Link href="/lugares" className="text-accent underline">lugares no mapa</Link> e a <Link href="/linha-do-tempo" className="text-accent underline">cronologia</Link>.</p>
      <PeopleIndex />
    </main>
  );
}
