"use client";
import Link from "next/link";
import { signOut, useAuth } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export function SignIn() {
  const { ready, email } = useAuth();
  if (!ready) return null;
  if (email)
    return (
      <div className="space-y-3">
        <h1 className="font-serif text-3xl font-semibold">Você está conectado</h1>
        <p className="break-all">{email}</p>
        <div className="flex gap-2">
          <Link href="/meu-estudo" className="rounded-lg bg-accent px-4 py-2.5 font-medium text-bg">
            Ir para Meu estudo
          </Link>
          <button onClick={() => signOut()} className="rounded-lg border border-line px-4 py-2.5">
            Sair
          </button>
        </div>
      </div>
    );
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-semibold">Entrar</h1>
      <LoginForm />
      <ul className="space-y-1 text-sm text-muted">
        <li>✓ Notas, destaques e planos de leitura guardados na sua conta.</li>
        <li>✓ O mesmo estudo no celular e no computador.</li>
        <li>✓ O que você já fez neste aparelho sobe para a conta ao entrar.</li>
      </ul>
      <p className="text-xs text-muted">Sem entrar, tudo continua funcionando e fica salvo só neste aparelho.</p>
    </div>
  );
}
