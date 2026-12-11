import type { Metadata } from "next";
import { InstallGuide } from "@/components/Install";

export const metadata: Metadata = { title: "Instalar o app" };

export default function Page() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="font-serif text-3xl font-semibold">Instalar no celular</h1>
      <p className="mt-1 text-muted">O app abre direto da tela inicial, em tela cheia, e guarda a Bíblia para ler sem internet.</p>
      <div className="mt-5">
        <InstallGuide />
      </div>
    </main>
  );
}
