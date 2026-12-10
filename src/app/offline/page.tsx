import Link from "next/link";

export const metadata = { title: "Sem conexão" };

export default function Offline() {
  return (
    <main className="mx-auto max-w-xl px-4 py-12 text-center">
      <h1 className="font-serif text-2xl font-semibold">Sem conexão</h1>
      <p className="mt-3 text-muted">
        Esta página ainda não foi guardada no aparelho. Os capítulos que você já abriu continuam disponíveis; para ler qualquer capítulo
        sem internet, use “Baixar a Bíblia para usar sem internet” na página Notas.
      </p>
      <p className="mt-6">
        <Link href="/" className="text-accent underline">
          Voltar ao início
        </Link>
      </p>
    </main>
  );
}
