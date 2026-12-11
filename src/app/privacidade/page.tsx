import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Política de privacidade" };
const titulo = "mb-2 text-xl font-semibold";

export default function Page() {
  return (
    <main className="mx-auto max-w-2xl space-y-7 px-5 py-10 leading-relaxed">
      <header><h1 className="text-3xl font-semibold">Política de privacidade</h1><p className="mt-2 text-sm text-muted">Solo Estudando · Site e aplicativos para iOS e Android · 11 de dezembro de 2026</p></header>
      <p>O Solo Estudando permite estudar a Bíblia sem criar conta. A equipe usa os dados descritos abaixo para oferecer os recursos que você escolhe, proteger o serviço e atender solicitações.</p>
      <section><h2 className={titulo}>Leitura e conta</h2>
        <p>Preferências, histórico de leitura e dados de estudo podem ficar no aparelho. Se você entrar com seu e-mail, o Supabase autentica o acesso por link ou código e guarda o identificador da conta. Notas, destaques e progresso são associados a esse identificador para sincronização. No site, isso também vale para o histórico de conversas do Knox. No app nativo, a conversa do Knox fica na memória durante o uso. O conteúdo das anotações e perguntas pode revelar convicções religiosas.</p>
      </section>
      <section><h2 className={titulo}>Knox e traduções</h2>
        <p>Para responder, o Knox envia à Anthropic sua pergunta, a passagem, trechos das fontes e as mensagens anteriores da conversa. Ao solicitar uma tradução no site, o texto a traduzir e sua referência também são processados pela Anthropic. Use apenas informações que você queira compartilhar com esse serviço. As respostas são geradas por IA.</p>
        <a href="https://privacy.anthropic.com/" className="text-accent underline">Privacidade na Anthropic</a>
      </section>
      <section><h2 className={titulo}>Serviços externos</h2>
        <p>A Cloudflare entrega o site e a API e pode processar endereço IP, horário, rota e informações técnicas do pedido. Consultas a acervos externos e mapas podem comunicar o endereço IP e o recurso solicitado ao provedor. Ao abrir música ou uma fonte externa, o provedor de destino recebe a conexão. No site, o vídeo do YouTube é carregado ao acionar o player. Lembretes no app, quando autorizados, são agendados no aparelho.</p>
        <p className="mt-2">O Solo Estudando usa os dados para funcionamento e suporte. Não vende os dados de estudo nem usa SDKs de anúncios para criar perfis publicitários.</p>
      </section>
      <section><h2 className={titulo}>Suporte, retenção e exclusão</h2>
        <p>Pedidos de suporte e denúncias são enviados à equipe. O protocolo, a data, o assunto, o texto e o e-mail opcional ficam em uma caixa privada na Cloudflare por até 90 dias. Inclua o protocolo ao pedir acesso, correção ou exclusão da mensagem.</p>
        <p className="mt-2">Os dados sincronizados ficam na conta até você apagá-los ou excluir a conta. A exclusão remove a conta e seus dados sincronizados da base em uso. Cópias técnicas de segurança dos provedores seguem o ciclo de retenção do serviço. Dados locais de outros aparelhos podem ser removidos nas configurações de armazenamento do navegador ou do aplicativo.</p>
        <p className="mt-2"><Link className="text-accent underline" href="/excluir-conta">Solicitar exclusão da conta</Link></p>
      </section>
      <section><h2 className={titulo}>Contato</h2>
        <p>Para falar com a equipe responsável pelo Solo Estudando sobre seus dados, use o formulário de atendimento e selecione “Privacidade e dados”. Informe um e-mail caso queira receber uma resposta. O contato direto é <a href="mailto:dockplusai@gmail.com" className="text-accent underline">dockplusai@gmail.com</a>.</p>
        <Link className="text-accent underline" href="/suporte">Falar com a equipe</Link>
      </section>
    </main>
  );
}
