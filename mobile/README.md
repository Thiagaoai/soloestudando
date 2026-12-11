# Solo Estudando — app (Expo)

App nativo para Android e iOS, feito com Expo (SDK 58, Expo Router, TypeScript). Fica nesta pasta e não interfere no
site: o `tsconfig.json` e o `eslint.config.mjs` da raiz ignoram `mobile/`, e o deploy do site (Cloudflare) não usa nada daqui.

## Visual

O tema claro combina branco suave e verde mineral. No escuro, links e ações usam jade sobre azul-noite.
O texto bíblico usa Literata e a interface usa Inter.
O Knox é um personagem fictício do Solo Estudando, inspirado no vestuário da Reforma. As ilustrações foram criadas com IA. Quando uma pergunta é enviada, Knox abre a Bíblia e continua lendo até chegar o primeiro trecho da resposta. Ele então se volta para o leitor. A animação é silenciosa. Com a opção de reduzir movimento do aparelho, cada etapa usa um retrato estático. Os créditos ficam em [Fontes](https://soloestudando.com/fontes#retrato-knox). [Vídeo de uma pergunta no Android](docs/prints/android-knox-abrindo-a-biblia.mp4).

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


## Teste local

Use Node 22.22 ou superior da linha 22 e instale as dependências dentro de `mobile/`.

```bash
cd mobile
npm ci
npm run typecheck
npm run lint
npm run android
```

O simulador iOS local usa macOS, Xcode 26.4+ e CocoaPods. Com o simulador instalado, rode `npm run ios`. Google Play e App Store usam o identificador `com.soloestudando.app`.

Para gerar o APK de teste local, com JDK 17 e Android SDK 37:

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a,x86_64
```

O APK inclui o pacote JavaScript, funciona sem Metro e fica em `android/app/build/outputs/apk/release/app-release.apk`. A assinatura de desenvolvimento desse APK se destina à instalação direta para testes. Para o Google Play, use o perfil de produção e a credencial de upload da organização.

## Distribuição de teste e lojas

O [guia de publicação](../docs/publicacao/LOJAS.md) registra os passos para Expo, Google Play e TestFlight. A [ficha das lojas](../docs/publicacao/FICHA.md) reúne descrição e material de cadastro.

| Perfil Expo | Uso |
| --- | --- |
| `development` | Cliente de desenvolvimento com Metro. |
| `preview` | APK interno no Android ou distribuição ad hoc no iOS com aparelhos registrados. |
| `simulator` | Build Release para simulador iOS. |
| `production` | AAB para o Google Play ou arquivo assinado para App Store Connect. |

Para o login por link mágico, autorize o redirecionamento exato `soloestudando://auth-callback` em **Supabase → Authentication → URL Configuration → Redirect URLs**. Teste recebendo o e-mail em uma conta de testes e tocando no link no aparelho. O app abre o conteúdo sem exigir login.

No aplicativo, **Meu estudo** oferece [Privacidade](https://soloestudando.com/privacidade) e [Suporte](https://soloestudando.com/suporte). Com sessão ativa, **Excluir minha conta** permite confirmar a exclusão e remover os dados de estudo locais. Pessoas fora do app podem iniciar o mesmo fluxo em [Exclusão de conta](https://soloestudando.com/excluir-conta). O Knox pede permissão antes do primeiro envio à Anthropic em cada nova sessão de conversa e permite relatar uma resposta à equipe.
