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

Nesta beta, Knox segura a Bíblia fechada, abre o livro e acompanha as páginas enquanto prepara a resposta. A animação é silenciosa e respeita a preferência de reduzir movimento do aparelho. As citações de Calvino abrem o comentário no versículo correspondente.

## Material gráfico

| Uso | Arquivo |
| --- | --- |
| Ícone Google Play 512 × 512 | [Ícone PNG com canal alfa](arte/icone-play-512.png) |
| Imagem de destaque do Google Play 1024 × 500 | [Arte PNG sem canal alfa](arte/destaque-play-1024x500.png) |
| Ícone Apple 1024 × 1024 | [Ícone fonte do app](../../mobile/assets/images/icon.png) |
| Telas nativas Android em 1080 × 1920, PNG de 24 bits | [Capturas para a Play Store](../../mobile/docs/prints/google-play/) |
| Telas nativas iPhone e iPad | [iPhone Hoje](apple/iphone-hoje.png) · [iPhone Knox](apple/iphone-knox.png) · [iPad Hoje](apple/ipad-hoje.png) · [iPad Knox](apple/ipad-knox.png). Capturas nativas nos simuladores de iPhone 17 Pro Max (1320 × 2868) e iPad Pro 13″ (2064 × 2752). |
| Guia do personagem | [As quatro expressões de Knox](arte/knox-expressoes.webp) · [Abertura da Bíblia](../../public/images/knox-abrindo.webp) · [Leitura em movimento](../../public/images/knox-leitura-loop.webp) |

O rosto do Knox foi criado com a ferramenta integrada de geração de imagens, usando a referência visual fornecida pelo autor do projeto. A direção de arte foi um boneco 3D de animação, adulto e acolhedor, inspirado nos estudiosos escoceses do século XVI, com gorro verde, barba ruiva, gola clara e o mesmo rosto em quatro poses. Da esquerda para a direita e de cima para baixo: saudação, leitura das fontes, reflexão e resposta. Os quatro recortes do app estão em `mobile/assets/images/`.

[Vídeo do Knox abrindo a Bíblia no chat](../screenshots/knox-retrato/knox-lendo.mp4) · [Captura no tema escuro](../screenshots/knox-retrato/knox-lendo.png). A gravação foi feita em navegador com tela de celular e uma resposta de teste com tempo controlado. Veja também o [chat no site aberto com perfil de iPhone](../screenshots/knox-retrato/celular-biblia.png). As gravações nativas mostram perguntas reais no [emulador de Pixel](https://github.com/Thiagaoai/soloestudando/releases/download/v1.0.0-beta.2/Knox-abrindo-a-Biblia-Android.mp4) e no [simulador de iPhone](https://github.com/Thiagaoai/soloestudando/releases/download/v1.0.0-beta.2/Knox-abrindo-a-Biblia-iPhone.mp4). O vídeo do iPhone abrevia o intervalo de leitura antes da resposta.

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

<details>
<summary>Prompt final usado para gerar as expressões do Knox</summary>

Ferramenta integrada ImageGen. A imagem enviada por Thiago orientou o estilo do desenho.

```text
Use the supplied picture ONLY as style reference: a charming, unmistakably CARTOON 3D animated figure, carved/simplified locks of hair and beard, sculpted cheeks and nose, friendly large eyes, matte clay-like stylized skin, lively squash-and-stretch expressions and luminous warm movie lighting. Create a DIFFERENT original figure for the Solo Estudando app: KNOX, a kind Scottish scholar inspired by John Knox of the 1500s. Scottish dark-teal flat bonnet with a soft sloping crown, thick expressive chestnut eyebrows, big rounded nose, warm pecan eyes, chestnut/auburn beard that tapers to a generous point on his chest with a subtle streak of gray, a warm cream folded collar, muted slate-green doublet or robe, friendly adult in his 40s. A distinctive clean animated silhouette and stylized proportions, oversized head, never photoreal, NO realistic human skin, NO painterly portrait. He must look instantly like a handsome lovable animated friend in this reference's visual language, not like Jesus: no headband, tunic or biblical desert clothing. He should be as clearly a CARTOON as the reference. Produce one SQUARE 2x2 grid expression sheet, 4 full-bleed square tiles without borders, no words/labels. The SAME Knox character and teal Scottish cap, beard, face and clothing in all four panels, consistently scaled for circle avatars. Every cell independently shows his complete cap with some headroom, full face and shoulders. Flat pale warm ivory backdrop, soft diffuse fill with gentle warm directional light, no scenery, no letters, religious symbols, UI or decorative additions. Top left: looking at the viewer with an open, delighted, welcoming smile. Top right: leaning down reading a book visible in the bottom of the square, thoughtful and curious. Bottom left: looking up to the side with hand on beard and one raised eyebrow, visibly thinking. Bottom right: facing viewer with open mouth explaining happily, one hand making an inviting storytelling gesture. Be expressive, playful, convincingly 3D cartoon with appealing shape language. Arrange four cells as exact quadrants with the centers at quarter points. No element crosses the center of the square.
```
</details>
