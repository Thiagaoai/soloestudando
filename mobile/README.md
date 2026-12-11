# Solo Estudando — app (Expo)

App nativo para Android e iOS, feito com Expo (SDK 58, Expo Router, TypeScript). Fica nesta pasta e não interfere no
site: o `tsconfig.json` e o `eslint.config.mjs` da raiz ignoram `mobile/`, e o deploy do site (Cloudflare) não usa nada daqui.

## Visual

Minimalista e tipográfico, próprio para usar até na igreja: papel claro (`#faf8f4`), tinta escura, um único tom de destaque
contido (`#8e3a22`; no modo escuro `#d79a7c` sobre `#121314`). Texto bíblico e títulos em Literata (serifada); interface em Inter.
Na conversa, o Knox usa um retrato gravado por William Holl, por volta de 1860, do acervo da Biblioteca Nacional do País de Gales.
O ícone e a abertura usam o logo A (sarça no livro). Uma parte do estudo por tela; a home mostra só a passagem do dia,
o botão "Estudar" e um índice discreto dos recursos.

Prints em `docs/prints/` (Android no emulador Pixel 7, claro e escuro; computador pela versão web do mesmo código).

## O que é nativo e o que abre o site

| Tela | Como funciona |
| --- | --- |
| **Hoje** e **Estudo do dia** | Nativas. A home mostra a passagem do dia; o estudo abre uma parte por tela. Lê `https://soloestudando.com/data/devocional/*.json`. Marca "concluído" na mesma tabela do site (`plan_progress`, plano `estudo-do-dia`). |
| **Bíblia** e leitura do capítulo | Nativa. Toque no versículo: painel com o original palavra por palavra (`/data/orig`), léxico (`/data/lex`), destaques, nota e "Perguntar ao Knox". |
| **Knox** | Nativo. Usa a mesma rota do site (`POST /api/assistente`) com o mesmo tipo de material (Bíblia Livre, KJV, original, léxico, contexto, Calvino/Henry/Gill, confissões, referências). |
| **Meu estudo** | Nativo. Notas, destaques e planos, no aparelho e, com login, nas mesmas tabelas do Supabase do site. Liga/desliga o lembrete das 7h. |
| **Entrar** | Nativo. Link mágico do mesmo Supabase; o link abre o app em `soloestudando://auth-callback`. |
| Recursos (índice da home) | Biblioteca, confissões, busca avançada, mapas, pessoas, linha do tempo, temas, livros e fontes abrem o site dentro do app (WebView), com cabeçalho nativo (o cabeçalho e a barra de baixo do site ficam ocultos; o rodapé com os créditos continua). |

Regras do site mantidas no app:

- **ESV desligada**: não aparece no seletor de traduções e nunca é pedida.
- **API.Bible** (ARA, NAA, ARC, NTLH, TB, NVT, conforme a chave do servidor): lida na hora pela rota `/api/apibible`, com `Cache-Control: no-store`, sem cópia no aparelho (fica só na memória da tela aberta), com o copyright devolvido pela API e a leitura registrada no FUMS. **Nunca** vai para o Knox.
- **Música do dia**: nunca toca sozinha. O app mostra o link "Ouvir …", que só abre o link oficial depois do toque. No WebView, `mediaPlaybackRequiresUserAction` está ligado.
- **Nada inventado e créditos visíveis**: todo o conteúdo vem dos mesmos JSON do site; cada parte do estudo tem "Fontes", a leitura mostra o crédito da tradução e do original, e os textos do projeto têm o selo "texto do projeto, revisão pendente".

## Rodar no computador

```bash
cd mobile
npm install
npx expo start            # abre o menu; "a" = Android, "i" = iOS
npx expo start --go       # força o Expo Go (o projeto tem expo-dev-client)
```

Sem Xcode/Android Studio: instale o **Expo Go** no celular e leia o QR code (mesma rede Wi-Fi).

Checagens: `npx tsc --noEmit` e `npx expo-doctor`.

APK de teste sem conta Expo (precisa de JDK 17 e Android SDK):

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease   # android/app/build/outputs/apk/release/app-release.apk
```

Esse APK é assinado com a chave de depuração: serve para testar, não para a Play Store (lá vai o build `production` do EAS).

## Supabase: Redirect URLs que precisam ser adicionadas

No painel do Supabase (projeto **biblia-reformada**) → **Authentication → URL Configuration → Redirect URLs**, adicione:

```
soloestudando://auth-callback
soloestudando://**
```

E, só para testar no Expo Go durante o desenvolvimento:

```
exp://**
```

O "Site URL" continua `https://soloestudando.com` (não mude). O template de e-mail do link mágico pode ficar como está
(`{{ .ConfirmationURL }}`): o Supabase redireciona para o endereço que o app pede (`emailRedirectTo`).

## Lojas: passo a passo

O app usa o EAS (serviço da Expo) para compilar e enviar às lojas. Não é preciso Mac para o Android; para o iOS o EAS
compila na nuvem, então também não é preciso Xcode.

Identificador nas duas lojas: **`com.soloestudando.app`** (em `app.json`: `ios.bundleIdentifier` e `android.package`).

### 1. Conta Expo (grátis)

1. Crie a conta em https://expo.dev/signup.
2. No terminal: `cd mobile && npx eas-cli@latest login`.
3. Ligue o projeto à conta (uma vez só): `npx eas-cli@latest init` — isso grava o `projectId` no `app.json`.

### 2. Testar no Android antes de publicar (APK interno)

```bash
npx eas-cli@latest build --platform android --profile preview
```

No fim o EAS mostra um link/QR para baixar o `.apk` e instalar no celular (permita "instalar apps de fontes desconhecidas").

### 3. Google Play Console (US$ 25, pagamento único)

1. Crie a conta de desenvolvedor em https://play.google.com/console (pessoa física ou organização; pede documento e, para conta pessoal nova, teste fechado com testadores antes de liberar a produção).
2. **Criar app** → nome "Solo Estudando", idioma português (Brasil), app gratuito.
3. Preencha as seções obrigatórias: política de privacidade (URL), classificação de conteúdo, público-alvo, segurança dos dados (o app guarda e-mail, notas e destaques no Supabase quando a pessoa entra), ícone 512×512, imagem de destaque 1024×500 e capturas de tela.
4. Para o `eas submit` enviar sozinho: no Google Cloud crie uma **conta de serviço** com acesso ao Play Console, baixe a chave JSON e guarde fora do repositório (o repositório é público). O primeiro envio do `.aab` pode ser feito à mão pelo Play Console.
5. Compile e envie:

```bash
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest submit --platform android --profile production   # vai para a faixa "internal" como rascunho
```

### 4. Apple Developer (US$ 99 por ano)

1. Inscreva-se em https://developer.apple.com/programs/enroll (com Apple ID e verificação em duas etapas; como organização precisa de D-U-N-S).
2. Em https://appstoreconnect.apple.com → **Apps → +** → novo app iOS, nome "Solo Estudando", bundle ID `com.soloestudando.app`, SKU `soloestudando`.
3. Preencha privacidade (dados coletados), classificação etária, categoria (Livros ou Educação), descrição, URL de suporte e de privacidade, capturas de tela de iPhone 6,9" e 6,5".
4. Compile e envie (o EAS cria certificados e perfis sozinho na primeira vez, pedindo o login da Apple):

```bash
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --profile production
```

5. O build aparece no **TestFlight** em alguns minutos; teste e depois envie para revisão na App Store Connect.

### Os dois de uma vez

```bash
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform all --profile production --latest
```

## Perfis do `eas.json`

- `development`: build com o dev client, para desenvolver com recarga rápida.
- `preview`: APK interno para Android (e build interno de iOS via ad hoc, que exige registrar os aparelhos).
- `production`: `.aab` para a Play Store e build para a App Store, com número de versão incrementado pelo EAS.
