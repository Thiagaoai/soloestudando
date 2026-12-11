# Solo Estudando

Esta branch reúne o site em Next.js e o [aplicativo nativo Expo](mobile/README.md) para iOS e Android. Para testar no celular ou preparar um envio, consulte o [guia de instalação e distribuição](docs/publicacao/LOJAS.md) e a [ficha das lojas com textos e artes](docs/publicacao/FICHA.md). A equipe pode [baixar o APK de teste](https://github.com/Thiagaoai/soloestudando/releases/download/v1.0.0-beta.2/Solo-Estudando-Android-beta.apk) e [ver o Knox durante uma pergunta no Android](https://github.com/Thiagaoai/soloestudando/releases/download/v1.0.0-beta.2/Knox-abrindo-a-Biblia-Android.mp4).

App de estudo bíblico nas línguas originais, em português: o que o texto original diz, o que as palavras significam, o que aconteceu na
história e como a tradição reformada o lê.

Digite uma passagem — `João 3:16`, `Rm 8:28-30`, `Gn 22`, `1 Co 13.4-7`, `John 3 16` — e estude:

- **Texto paralelo**: Bíblia Livre (2018, de Diego Santos, Mario Sérgio e Marco Teles, atualizada a partir da Almeida de 1819; licença CC BY 3.0 BR, não é domínio público), Bíblia Portuguesa Mundial, King James (1769) e o original.
- **Original**: hebraico do Códice de Leningrado (WLC) com vogais e acentos (direita→esquerda) e grego do NT em duas edições — texto
  crítico (NA28) ou Textus Receptus (Scrivener 1894) — com as diferenças TR × crítico marcadas por versículo.
- **Interlinear e estudo de palavras**: clique em qualquer palavra para ver lema, transliteração, número de Strong, morfologia explicada em
  português, glosa, dicionário de Strong, léxico de Abbott-Smith (grego), etimologia/raiz e todas as ocorrências com gráfico por livro.
- **Contexto histórico** dos 66 livros (autor, data, destinatários, cenário, contexto político e cultural, lugares, leitura reformada,
  fontes) e de ~50 episódios notáveis.
- **Leitura reformada**: comentários integrais de João Calvino, Matthew Henry, John Gill, Keil & Delitzsch, notas da Bíblia de Genebra e
  Jamieson-Fausset-Brown; e as **confissões e catecismos** (Westminster, Heidelberg, Belga, Dort, Batista de 1689, Helvética, Escocesa,
  Galicana e outros — 25 documentos) que citam o versículo como texto-prova.
- **Referências cruzadas** (OpenBible.info / Treasury of Scripture Knowledge) com o texto de cada referência.
- **Septuaginta** (texto grego e tradução inglesa de Brenton) alinhada aos versículos hebraicos pelas regras TVTMS, com leitura na numeração da LXX.
- **Léxico aprofundado**: Strong, Abbott-Smith, Dodson, BDB (com troncos verbais), TWOT, sentidos desambiguados, campo semântico (como a palavra é traduzida em cada ocorrência), raiz hebraica e família de palavras, derivados e gráfico de frequência.
- **Mapas** (Leaflet/OpenStreetMap) com os lugares do trecho; **cronologia** situando cada capítulo; **pessoas** (3.068, com genealogia) e **lugares** (1.296) com todas as aparições.
- **Biblioteca reformada**: 27 obras integrais de domínio público (Institutas de Calvino, Lutero, Owen, Watson, Bunyan, Baxter, Rutherford, Flavel, Edwards, Gill, Hodge, Kuyper, Bavinck, Spurgeon, Ryle, Pink, Agostinho) com ~37 mil citações bíblicas ligadas aos versículos; Treasury of David de Spurgeon nos Salmos; índice de autores modernos só com referências e links oficiais.
- **31 confissões e catecismos** (incl. 39 Artigos, Artigos Irlandeses, Lambeth, Savoy, Londres 1644 e Filadélfia 1742), com busca.
- **Temas** da teologia reformada (TULIP, teologia do pacto, loci, solas) com passagens-chave.
- **Knox, assistente de estudo com IA** (Claude, opcional): responde só com base no material carregado e cita as fontes [S#], cada uma com link
  para o lugar no app; sugestões de pergunta próprias de cada passagem; modos "Explique simples" e "Aprofundar (grego e hebraico)"; copiar e
  compartilhar a resposta; conversas salvas no aparelho e, com login, na conta (tabela `knox_conversations`, ver `supabase/schema.sql`).
- **Música do dia** em todos os estudos do dia, com o player oficial incorporado (YouTube sem cookies), conferida pelo oEmbed.
- Knox é um personagem fictício. Ao receber uma pergunta, ele abre a Bíblia, baixa o olhar e acompanha as páginas. Quando a resposta começa, ele volta a olhar para você. A animação é silenciosa e respeita a preferência de reduzir movimento. A pintura de Rembrandt no índice de recursos e as ilustrações do assistente têm sua origem registrada em `/fontes`.
- **Planos de leitura**, devocional diário (Spurgeon, Manhã e Noite), **destaques** coloridos, **notas** (navegador ou Supabase), **busca** em Bíblia/confissões/biblioteca e **exportação do estudo em PDF**.
- Modo claro/escuro, layout para celular.

## Como rodar

Requisitos: Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
```

Os dados bíblicos já vêm prontos em `public/data` (≈ 70 MB de JSON compacto por livro/capítulo). Nenhuma API paga é necessária.

Os comentários (Calvino, Henry, Gill…) são lidos da [Free Use Bible API](https://bible.helloao.org) (gratuita, domínio público). Para
tê-los localmente/offline (≈ 180 MB, fora do git):

```bash
npm run data:commentaries   # baixa e copia para public/data/comm
```

### Regenerar os dados a partir das fontes

```bash
npm run data:fetch   # baixa as fontes abertas para .cache/raw
npm run data         # gera public/data
```

### Variáveis de ambiente (opcionais)

Copie `.env.example` para `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` — sincronização de notas. Crie a tabela com `supabase/schema.sql` e
  habilite login por e-mail (magic link). Sem as chaves, as notas ficam no `localStorage`.
- `ANTHROPIC_API_KEY` — ativa o assistente de estudo (modelo `claude-opus-5-5`, com fallback de recusa no servidor). Sem a chave, a aba mostra como ativar.

### Tradução automática para o português (opcional)

Os léxicos e comentários vêm de fontes em inglês. Com uma chave da Anthropic (`ANTHROPIC_API_KEY`, ou um perfil `ant auth login`):

```bash
node scripts/translate-lexicon.mjs --dry-run   # conta: ~21 mil verbetes, ~7,8 M caracteres, ~670 pedidos
node scripts/translate-lexicon.mjs             # envia um lote (Message Batches, metade do preço) e espera
```

Traduz glosas, Strong (definição e etimologia), Dodson, Abbott-Smith e BDB com o modelo `claude-opus-5-5` e grava em
`public/data/lex-pt/`. O app mostra "Português (tradução automática)" com opção de ver o original. O script é retomável
(o id do lote fica em `.cache/translate-lex.json`) e pula o que já foi traduzido; `--only G00,H30` limita a alguns baldes e
`--model` troca o modelo. Custo estimado com o lote (50%): na ordem de US$ 30–40.

Comentários e obras da biblioteca têm o botão **Traduzir para português** por trecho, servido por `/api/traduzir`
(cache na memória do servidor e no navegador). Sem a chave, o botão avisa que a tradução está desativada.

## Publicação (Cloudflare Workers)

Produção: **https://biblia-reformada.dockplusai.workers.dev** (Worker `biblia-reformada`, adaptador OpenNext).

```bash
npm run cf:deploy        # opennextjs-cloudflare build && deploy (wrangler precisa estar logado)
npm run cf:preview       # prévia local no runtime do Workers
npx wrangler secret put ANTHROPIC_API_KEY   # ativa o assistente e a tradução (opcional)
```

- Todas as páginas com dados são estáticas (geradas no build); o cache incremental do Next fica nos static assets
  (`open-next.config.ts`), sem R2/KV.
- `public/data` vai como static assets (limites: 20 mil arquivos, 25 MiB por arquivo). `public/.assetsignore` deixa de
  fora `data/comm` (os comentários vêm da API HelloAO quando não estão locais).
- A busca roda no navegador (`src/lib/search.ts`) a partir de arquivos combinados (`text/*/_all.json`, `lib/*/_all.json`),
  sem custo de CPU no Worker. `/api/assistente` e `/api/traduzir` rodam no Worker.
- Variáveis públicas do Supabase (`NEXT_PUBLIC_*`) entram no build: defina-as no ambiente antes de `npm run cf:deploy`.

## Estrutura

```
src/app/                 páginas (estudo, livros, confissões, notas, fontes)
src/components/study/    visão de estudo e painéis (palavra, contexto, comentários, confissões, referências, notas, TR×crítico)
src/lib/                 referências e nomes dos livros, morfologia em PT, acesso a dados, notas
src/data/books.json      66 livros: nomes/abreviações PT e EN, capítulos e versículos
src/data/context/        contexto histórico curado (AT, NT, episódios)
scripts/                 pipeline de dados (fetch-sources.sh, build-data.mjs, comentários)
public/data/             dados gerados (texto, original, léxico, ocorrências, refs cruzadas, confissões)
```

## Fontes e licenças

| Conteúdo | Fonte | Licença |
|---|---|---|
| Bíblia Livre | Diego Santos, Mario Sérgio e Marco Teles (2018), via eBible.org | CC BY 3.0 BR |
| Bíblia Portuguesa Mundial | eBible.org | Domínio público |
| King James Version (1769) | eBible.org / CrossWire | Domínio público |
| Hebraico (WLC) + morfologia + glosas | TAHOT — Tyndale House / STEPBible (de OpenScriptures/OSHB) | CC BY 4.0 |
| Grego NA28/TR/Byz + variantes | TAGNT — Tyndale House / STEPBible | CC BY 4.0 |
| Léxicos (glosas, Abbott-Smith) | TBESG/TBESH — STEPBible | CC BY 4.0 (Abbott-Smith 1922 em domínio público) |
| Dicionários de Strong | OpenScriptures | Domínio público / CC BY-SA |
| Referências cruzadas | OpenBible.info | CC BY |
| Comentários (Calvino, Henry, Gill, K&D, Genebra, JFB) | Free Use Bible API (HelloAO) | Domínio público |
| Confissões e catecismos | Creeds.json (NonlinearFruit) e thewestminsterstandard.org (BCW) | Domínio público / Unlicense |
| Septuaginta (Brenton, grego e inglês) | eBible.org | Domínio público |
| Versificação LXX↔hebraico (TVTMS) | STEPBible | CC BY 4.0 |
| BDB, índice lexical | Open Scriptures (HebrewLexicon) | BDB em domínio público; dados CC BY |
| Léxico de Dodson | biblicalhumanities | CC0 |
| Pessoas, lugares, eventos | Theographic Bible Metadata | CC BY-SA 4.0 |
| Coordenadas | OpenBible.info | CC BY |
| Dicionário de Easton (1897) | via Theographic | Domínio público |
| Obras da biblioteca | Christian Classics Ethereal Library | Domínio público; uso pessoal/educacional |
| Treasury of David | lyteword/chspurgeon-tod | CC0 |
| Confissões batistas de 1644 e Filadélfia (1742), provas da 1689 | The Reformed Reader, Fordham Sourcebook, Baptist History Homepage, Wikisource (conferidos entre si) | Domínio público |
| 39 Artigos / Irlandeses / Lambeth / Savoy | Wikisource; P. Schaff, Creeds of Christendom (1877) | Domínio público |
| Contexto histórico | escrito para este projeto, com referências citadas | — |

Detalhes na página **/fontes** do app. Textos de autores modernos sob copyright não são copiados.
