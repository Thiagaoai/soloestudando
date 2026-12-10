import type { Metadata } from "next";
import { NotesList } from "@/components/NotesList";
import { DownloadBible } from "@/components/Pwa";

export const metadata: Metadata = { title: "Minhas notas" };

export default function NotasPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Minhas notas</h1>
      <NotesList />
      <div className="mt-8">
        <DownloadBible />
      </div>
    </main>
  );
}
