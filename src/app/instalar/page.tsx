import type { Metadata } from "next";
import { InstallGuide } from "@/components/Install";

export const metadata: Metadata = { title: "Instalar o app" };

export default function Page() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="font-serif text-3xl font-semibold">Instalar no celular</h1>
      <p className="mt-1 text-muted">No iPhone e no Android, você já pode adicionar o site à tela inicial para ler e estudar.</p>
      <div className="mt-5">
        <InstallGuide />
      </div>
      <section className="mt-10 border-t border-line pt-6">
        <h2 className="text-lg font-semibold">Testar o aplicativo nativo</h2>
        <p className="mt-2 text-sm text-muted">A versão de teste para Android está disponível em APK. Para o iPhone, o guia da equipe reúne os passos do simulador e do TestFlight.</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-accent">
          <a href="https://github.com/Thiagaoai/soloestudando/releases/tag/v1.0.0-beta.1" className="hover:underline">Baixar o APK de teste</a>
          <a href="https://github.com/Thiagaoai/soloestudando/blob/main/docs/publicacao/LOJAS.md" className="hover:underline">Guia de testes</a>
        </div>
      </section>
    </main>
  );
}
