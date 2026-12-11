import type { Metadata } from "next";
import Link from "next/link";
import { DeleteAccount } from "@/components/DeleteAccount";

export const metadata: Metadata = { title: "Excluir conta" };

export default function Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-5 py-10 leading-relaxed">
      <h1 className="text-3xl font-semibold">Excluir sua conta do Solo Estudando</h1>
      <p>A exclusão é definitiva. Ela encerra o acesso com este e-mail e apaga da conta as notas, os destaques, o progresso dos planos e as conversas sincronizadas do Knox. Se quiser guardar suas notas, exporte-as em Meu estudo antes de continuar.</p>
      <DeleteAccount />
      <p className="border-t border-line pt-4 text-sm text-muted">Cópias locais de outros aparelhos precisam ser removidas no próprio aparelho. Mensagens de suporte seguem o prazo da política de privacidade. Se perdeu acesso ao e-mail, fale com a equipe para orientar a verificação da conta.</p>
      <nav className="flex gap-4 text-sm text-accent"><Link className="underline" href="/suporte">Falar com o suporte</Link><Link className="underline" href="/privacidade">Privacidade</Link></nav>
    </main>
  );
}
