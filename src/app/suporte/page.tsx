import type { Metadata } from "next";
import Link from "next/link";
import { SupportForm } from "@/components/SupportForm";

export const metadata: Metadata = { title: "Suporte e contato" };

export default function Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-5 py-10">
      <h1 className="text-3xl font-semibold">Suporte do Solo Estudando</h1>
      <p>Fale com a equipe sobre a leitura, o acesso à conta ou uma resposta do Knox. O formulário funciona também para quem usa o app sem conta.</p>
      <p className="text-sm">Você também pode escrever para <a href="mailto:dockplusai@gmail.com" className="text-accent underline">dockplusai@gmail.com</a>.</p>
      <SupportForm />
      <nav className="flex flex-wrap gap-4 border-t border-line pt-4 text-sm text-accent">
        <Link href="/privacidade" className="underline">Política de privacidade</Link>
        <Link href="/excluir-conta" className="underline">Excluir minha conta</Link>
      </nav>
    </main>
  );
}
