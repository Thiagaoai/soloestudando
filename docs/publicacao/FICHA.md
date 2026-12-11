# Ficha de publicação · Solo Estudando

## Identificação

| Campo | Conteúdo preparado |
| --- | --- |
| Nome para Apple e Google | Solo Estudando |
| Idioma | Português (Brasil) |
| Categoria sugerida | Educação |
| App ID / nome do pacote | `com.soloestudando.app` |
| Subtítulo Apple | Bíblia e estudo reformado |
| Descrição curta Google | Estude a Bíblia com o texto original, comentários e o assistente Knox. |
| Palavras-chave Apple | bíblia,estudo,reforma,hebraico,grego,calvino,devocional,léxico,confissões |
| E-mail público de suporte | dockplusai@gmail.com |
| Site | https://soloestudando.com |
| Suporte | https://soloestudando.com/suporte |
| Política de privacidade | https://soloestudando.com/privacidade |
| Exclusão de conta | https://soloestudando.com/excluir-conta |
| Créditos e licenças do acervo | https://soloestudando.com/fontes |

## Descrição longa

Comece pela passagem do dia ou escolha um livro da Bíblia. Toque em um versículo para explorar palavras em hebraico e grego, consultar o léxico e ler comentários da tradição reformada.

O Knox é um companheiro de estudo com inteligência artificial. Faça uma pergunta sobre a passagem e confira as fontes citadas na resposta. Você pode relatar uma resposta diretamente na conversa.

Reúna suas anotações, destaques e planos em Meu estudo. A leitura pode começar sem cadastro. Ao entrar por e-mail, você também pode sincronizar notas, destaques e progresso entre dispositivos. O app oferece leitura nos temas claro e escuro e lembretes opcionais no celular.

## Notas da versão beta

Primeira versão de teste para a equipe com leitura bíblica, estudo do dia, notas e Knox. As citações de Calvino abrem o comentário no versículo correspondente. O novo Knox é um personagem desenhado, com quatro expressões que acompanham a conversa.

## Material gráfico

| Uso | Arquivo |
| --- | --- |
| Ícone Google Play 512 × 512 | [Ícone PNG com canal alfa](arte/icone-play-512.png) |
| Imagem de destaque do Google Play 1024 × 500 | [Arte PNG sem canal alfa](arte/destaque-play-1024x500.png) |
| Ícone Apple 1024 × 1024 | [Ícone fonte do app](../../mobile/assets/images/icon.png) |
| Telas nativas Android em formato vertical | [Capturas para a Play Store](../../mobile/docs/prints/google-play/) |
| Telas nativas iPhone e iPad | O workflow [iOS · Simulador](https://github.com/Thiagaoai/soloestudando/actions/workflows/ios-simulador.yml) gera as capturas no diretório `capturas/` do artefato da execução. Confira tamanho, idioma e conteúdo antes de enviar à Apple. |
| Guia do personagem | [As quatro expressões de Knox](arte/knox-expressoes.webp) |

O rosto do Knox foi criado com a ferramenta integrada de geração de imagens, usando a referência visual fornecida pelo autor do projeto. A direção de arte foi um boneco 3D de animação, adulto e acolhedor, inspirado nos estudiosos escoceses do século XVI, com gorro verde, barba ruiva, gola clara e o mesmo rosto em quatro poses. Da esquerda para a direita e de cima para baixo: saudação, leitura das fontes, reflexão e resposta. Os quatro recortes do app estão em `mobile/assets/images/`.

## Privacidade, segurança dos dados e revisão

Use a tabela como base para preencher **App Privacy** e **Data safety** conforme as definições de cada loja. O titular confirma as respostas considerando os provedores e as configurações efetivamente usados na versão de produção. [Apple](https://developer.apple.com/app-store/app-privacy-details/) · [Google](https://support.google.com/googleplay/android-developer/answer/10787469)

| Fluxo | Dado, destino e finalidade |
| --- | --- |
| Acesso opcional | E-mail e ID de usuário no Supabase para autenticação e sincronização. |
| Estudo pessoal | Notas, versículos destacados e progresso podem ser associados à conta e sincronizados. Esses dados podem revelar preferências ou crenças religiosas. Declarar as categorias correspondentes de conteúdo, atividade e dados sensíveis quando aplicáveis. |
| Knox | Após consentimento, pergunta, conversa recente, passagem e fontes selecionadas seguem ao servidor do Solo Estudando e à Anthropic para gerar a resposta. O site permite salvar conversas no aparelho e sincronizá-las com login. Considerar mensagens e outros conteúdos fornecidos pelo usuário. |
| Suporte e denúncia | O envio é voluntário. Texto enviado, assunto, protocolo, data e e-mail opcional ficam na caixa privada de atendimento por até 90 dias. A denúncia da IA pode ser feita no app, sem e-mail. |
| Fornecedores de conteúdo | O app acessa fontes remotas e algumas telas em WebView. Traduções licenciadas, registro de leitura do provedor e mídias externas estão descritos em Fontes e Privacidade. Confirmar as declarações referentes a esses componentes e aos diagnósticos da infraestrutura. |
| Lembretes | As notificações de estudo são opcionais e agendadas no dispositivo. |
| Exclusão | O usuário autenticado pode excluir a conta em Meu estudo. A mesma operação está disponível pela URL pública de exclusão, após verificação de identidade. Atendimento e cópias técnicas têm os prazos descritos na política. |

**Orientação para os revisores.** Abra Hoje → Estudar. Abra Bíblia, escolha João 3 e toque no versículo 16. Em Knox, faça uma pergunta, leia o consentimento e examine as fontes de uma resposta. A ação Denunciar resposta abre a confirmação do envio à equipe. Meu estudo permite trabalhar localmente e entrar por link mágico. Para revisar a parte sincronizada, forneça à loja um acesso de revisão que ela consiga usar, com os detalhes nos campos privados do console. Não publique credenciais no Git.

**Preenchimento pelo titular.** Use a identidade jurídica, o endereço e o telefone reais do titular quando solicitados. Responda aos questionários de público, faixa etária, conteúdo gerado por IA e criptografia segundo a versão enviada. A ilustração do personagem não define o público-alvo. O responsável pela publicação deve confirmar os direitos de distribuição de traduções, bibliotecas e mídias conforme as licenças listadas em Fontes.
