# Bíblia Reformada

App de estudo bíblico nas línguas originais, em português: o que o texto original diz, o que as palavras significam, o que aconteceu na
história e como a tradição reformada o lê.

Digite uma passagem — `João 3:16`, `Rm 8:28-30`, `Gn 22`, `1 Co 13.4-7`, `John 3 16` — e estude:

- **Texto paralelo**: Bíblia Livre (Almeida 1819 revista, Textus Receptus), Bíblia Portuguesa Mundial, King James (1769) e o original.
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
- **Notas pessoais** por passagem (no navegador, ou sincronizadas com Supabase), busca e exportação.
- Modo claro/escuro, layout para celular, impressão/PDF do estudo.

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
- `ANTHROPIC_API_KEY` — reservado para o assistente de estudo com IA (próxima etapa).

## Deploy na Vercel

1. Suba o repositório para o GitHub.
2. Na Vercel, “Add New Project” → importe o repositório (framework: Next.js, sem configuração extra).
3. (Opcional) Defina as variáveis de ambiente acima.
4. Deploy. O build (`next build`) pré-renderiza livros e confissões; o estudo de passagens lê os JSON estáticos de `public/data` pela CDN.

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
| Contexto histórico | escrito para este projeto, com referências citadas | — |

Detalhes na página **/fontes** do app. Textos de autores modernos sob copyright não são copiados.
