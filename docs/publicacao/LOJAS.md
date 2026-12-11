# Testar e distribuir o Solo Estudando

O repositório [Thiagaoai/soloestudando](https://github.com/Thiagaoai/soloestudando) reúne o site na raiz e o app Expo em `mobile/`. O app usa os serviços de `soloestudando.com`. A versão de teste tem o identificador `com.soloestudando.app` nas duas plataformas.

## Começar um teste

| Onde testar | O que abrir |
| --- | --- |
| Android físico | Abra a [versão beta no GitHub](https://github.com/Thiagaoai/soloestudando/releases/tag/v1.0.0-beta.2) no aparelho e baixe **Solo-Estudando-Android-beta.apk** em Assets. Autorize a instalação pelo navegador ou gerenciador de arquivos, instale, abra o app e revogue essa permissão depois. O APK inclui o JavaScript e funciona sem servidor de desenvolvimento. |
| iPhone físico, pelo navegador | Abra [Instalar no celular](https://soloestudando.com/instalar) e siga o guia para adicionar o site à tela inicial. |
| iPhone físico, app nativo | Convite do TestFlight ou distribuição ad hoc com aparelho registrado. O primeiro convite depende da conta Apple Developer do titular e do envio de um build assinado. |
| Simulador em Mac Apple Silicon | Baixe e descompacte o [app da beta 2 para simulador](https://github.com/Thiagaoai/soloestudando/releases/download/v1.0.0-beta.2/SoloEstudando-simulador-arm64.zip). O workflow [iOS · Simulador](https://github.com/Thiagaoai/soloestudando/actions/workflows/ios-simulador.yml) gera novas compilações e capturas. Abra um simulador iOS compatível, execute `xcrun simctl install booted /caminho/SoloEstudando.app` e `xcrun simctl launch booted com.soloestudando.app`. O pacote de simulador é específico para o Mac. |

O APK da beta 2 requer Android 7.0 ou superior (API 24), declara API de destino 36 e contém as arquiteturas arm64-v8a, armeabi-v7a e x86_64. Ele usa assinatura de desenvolvimento. Uma instalação anterior assinada com outra chave pode exigir desinstalação, que remove os dados locais do app. Quem já usa o aplicativo deve sincronizar ou guardar suas notas antes de trocar a instalação. A distribuição de produção usa uma chave própria. O arquivo de somas SHA-256 acompanha o APK na versão do GitHub.

Para desenvolver a partir do código, clone o repositório, entre em `mobile/`, use Node 22.22+ da linha 22 e rode `npm ci`. Os comandos locais de TypeScript, lint e build estão no [README do app](../../mobile/README.md).

## Roteiro de aceitação

1. Abra **Hoje**, entre no estudo e toque em um comentário de João Calvino. Confira autor, passagem e texto, depois expanda o capítulo. No site, use [Gênesis 3:15 com Calvino selecionado](https://soloestudando.com/estudo/genesis/3?v=15&aba=comentarios&autor=john-calvin).
2. Em **Bíblia**, abra um capítulo, toque em um versículo e confira o texto original. Salve uma nota com conteúdo fictício em **Meu estudo**, feche e reabra o app.
3. Abra **Knox**. Confira o boneco de gorro verde. Faça uma pergunta, leia o consentimento de envio à Anthropic e teste cancelar. Ao autorizar, observe o Knox abrindo a Bíblia e acompanhando as páginas. A primeira parte da resposta aparece assim que chega e encerra a animação de leitura. Confira a referência citada. Com a preferência de reduzir movimento do aparelho ativada, repita a pergunta e verifique o retrato estático. O formulário de denúncia deve permitir revisar o envio.
4. Alterne o tema do aparelho e confira texto, botões e retrato. Abra a música de um estudo e confirme que ela depende de um toque. Se testar lembretes, conceda e revogue a permissão de notificações.
5. Com uma conta de teste e acesso à sua caixa de e-mail, peça um link mágico no celular. Abra o link no aparelho em que iniciou o login. Se o site abrir primeiro, toque em **Continuar no app**. Confira a sessão em **Meu estudo** e sincronize uma nota. Em **Meu estudo**, confirme que cancelar a exclusão mantém a conta. Use apenas uma conta descartável para testar a confirmação definitiva.
6. Abra [suporte](https://soloestudando.com/suporte), [privacidade](https://soloestudando.com/privacidade) e [exclusão de conta](https://soloestudando.com/excluir-conta) fora do app. Ao relatar um problema, inclua plataforma, versão e passos. Omita o texto de notas pessoais.

## Preparação comum para as lojas

1. O titular entra na conta Expo e vincula o projeto ao time correto. Em `mobile/`, execute `npx eas-cli@latest login` e, se ainda faltar o vínculo, `npx eas-cli@latest init`. Confira com `npx eas-cli@latest project:info`. Registre o ID real gerado na configuração do projeto. Guarde as credenciais de assinatura nos serviços de credenciais da organização.
2. Para abrir o app diretamente pelo link de e-mail, acrescente `soloestudando://auth-callback` às **Redirect URLs** em [Authentication → URL Configuration](https://supabase.com/dashboard/project/fjmzcoiqedkginimtxtq/auth/url-configuration). Se o Supabase devolver o código à raiz do site, o botão **Continuar no app** o entrega ao aplicativo que iniciou o login. O aplicativo usa o verificador PKCE guardado naquele aparelho. Valide com uma caixa de teste sob seu controle.
3. Use os textos, artes, contato e URLs da [ficha de publicação](FICHA.md). Confira as respostas sobre tratamento de dados com o SDK e os serviços da versão a enviar. A operação das mensagens de suporte e denúncias está no [guia de suporte](../SUPORTE.md).
4. Reserve o nome no painel de cada loja. O identificador no app e no cadastro deve coincidir. A disponibilidade do nome comercial é confirmada pela própria loja. O perfil `production` incrementa o número de build com o controle remoto do EAS.

## Apple · TestFlight e App Store

1. Com o Apple Developer Program ativo, registre o App ID e crie o aplicativo iOS no App Store Connect. Selecione o time correto, idioma Português (Brasil), identificador `com.soloestudando.app` e um SKU interno único. O titular aceita os contratos e informa os dados legais solicitados. [Cadastro de aplicativo na Apple](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/)
2. Em `mobile/`, execute `npx eas-cli@latest build --platform ios --profile production`. Configure certificado e perfil de distribuição para esse App ID. Após o build, use `npx eas-cli@latest submit --platform ios --profile production --id <ID-DO-BUILD-IOS>`. Se solicitado, escolha o app existente e guarde o ID numérico dele no serviço de submissão. [Envio iOS pelo Expo](https://docs.expo.dev/submit/ios/)
3. No TestFlight, aguarde o processamento, preencha as informações de teste e convide a equipe interna. Para testadores externos, crie o grupo e envie o primeiro build à revisão de beta. O TestFlight disponibiliza cada build por até 90 dias. [TestFlight](https://developer.apple.com/testflight/)
4. Para a ficha pública, acrescente descrição, categoria, classificação etária, privacidade, contato de revisão e capturas **reais** de iPhone e iPad. A configuração suporta iPad. Use as imagens adequadas às classes de tela pedidas no App Store Connect. [Tamanhos oficiais](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
5. Vincule o build à versão, informe os direitos de conteúdo e as declarações de criptografia e acessibilidade conforme o binário e os testes. Forneça acesso de revisão às funções com login por um método utilizável pela equipe da Apple. O titular escolhe **Enviar para revisão** e controla a data de lançamento. [Diretrizes de revisão](https://developer.apple.com/app-store/review/guidelines/)

## Google · Teste interno e Play Store

1. Na Play Console da organização, crie **Solo Estudando**, idioma Português (Brasil), app gratuito. Configure o Play App Signing e guarde a upload key sob o controle da organização. Use a conta de desenvolvedor verificada do titular.
2. Em `mobile/`, execute `npx eas-cli@latest build --platform android --profile production`. Baixe o **Android App Bundle (.aab)**. No primeiro envio, faça o upload manual no teste interno da Play Console; o envio pela API requer um upload inicial pelo painel. [Envio Android pelo Expo](https://docs.expo.dev/submit/android/)
3. Crie a lista de testadores, adicione o AAB à faixa **Teste interno**, publique nessa faixa e envie o link de adesão aos convidados. O envio público à produção é uma ação separada. Para envios posteriores, vincule a conta de serviço no EAS e use `npx eas-cli@latest submit --platform android --profile production --id <ID-DO-BUILD-ANDROID>`. O perfil do repositório cria rascunho na faixa interna. [Faixas de teste do Google Play](https://support.google.com/googleplay/android-developer/answer/9845334)
4. Preencha classificação indicativa, acesso para revisão, público-alvo, anúncios, segurança de dados, e-mail público, política de privacidade e URL de exclusão. Verifique no painel as exigências vigentes de API de destino e compatibilidade para o AAB que será enviado. Use o ícone, a imagem de destaque e as capturas nativas da ficha. [Recursos gráficos](https://support.google.com/googleplay/android-developer/answer/9866151)
5. Se a conta for pessoal, criada após 13 de novembro de 2023 e sujeita à regra de acesso à produção, organize o teste fechado com pelo menos 12 testadores inscritos continuamente por 14 dias e solicite acesso à produção. Escolha a faixa pública somente quando o titular autorizar. [Regra do teste fechado](https://support.google.com/googleplay/android-developer/answer/14151465)
