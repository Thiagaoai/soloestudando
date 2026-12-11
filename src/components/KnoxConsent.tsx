import Link from "next/link";

export function KnoxConsent({ onAccept, onCancel }: { onAccept: () => void; onCancel: () => void }) {
  return (
    <section aria-label="Permissão para enviar à Anthropic" className="space-y-3 rounded-lg border border-line bg-panel p-4 text-sm">
      <h2 className="font-semibold">Permitir o envio à Anthropic?</h2>
      <p>Para o Knox responder, sua pergunta, a passagem com as fontes e as mensagens anteriores desta conversa serão enviadas à Anthropic. Esta permissão vale até você fechar a aba. <Link href="/privacidade" className="text-accent underline">Ver privacidade</Link></p>
      <div className="flex gap-3">
        <button onClick={onAccept} className="rounded-md bg-accent px-3 py-2 text-bg">Permitir e enviar</button>
        <button onClick={onCancel} className="rounded-md px-2 py-2 text-muted hover:text-accent">Cancelar</button>
      </div>
    </section>
  );
}
