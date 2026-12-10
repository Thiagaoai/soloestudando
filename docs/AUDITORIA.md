# Auditoria funcional — Bíblia Reformada

**Data:** 10/12/2026
**App testado:** https://biblia-reformada.dockplusai.workers.dev (versão publicada a partir do commit `0034c32`)
**Modo:** somente leitura. Nenhum código foi alterado, nada foi commitado nem publicado.

**Como foi testado:**
- Chrome real via Playwright, em tamanho de celular (390×844, toque, tela 2×).
- Roteiros em `scratchpad/pw/audit*.mjs`.
- Leitura direta dos dados em `public/data` e `.cache/raw`.

**Passagens obrigatórias:** Gn 1:1, Sl 23:1, Jo 1:1, Jo 19:30, Rm 8:28. Todas abriram e todas as 11 abas do painel carregaram nas cinco, sem tela em branco.

**Prints:** pasta `docs/auditoria/`. Os nomes estão citados nas tabelas.

---

## 1. Funcionalidades anunciadas (home, menu e código)

Status: **FUNCIONA** (com dado real, fonte indicada) · **PARCIAL** (funciona, mas com falha ou lacuna relevante) · **VAZIA** (placeholder ou vitrine) · **QUEBRADA**.

| # | Funcionalidade | Status | Evidência | Correção sugerida |
|---|---|---|---|---|
| 1 | Leitura do capítulo (tela limpa) | FUNCIONA | Texto da Bíblia Livre já no HTML, sem painéis (`51-leitura-limpa.png`). Abre em 1,5 s no celular. | — |
| 2 | Tocar no versículo abre o estudo (folha de baixo) | FUNCIONA | As 5 passagens abrem o painel com o original e o rótulo de língua: Gn 1:1 e Sl 23:1 "Hebraico · Códice de Leningrado"; Jo 1:1, Jo 19:30 e Rm 8:28 "Grego · texto crítico (NA28)" (`10-jo19-30-painel.png`). | — |
| 3 | Texto original hebraico | FUNCIONA | Fonte: TAHOT (Tyndale House/STEPBible, CC BY 4.0), que é o Códice de Leningrado (WLC) do OpenScriptures/morphhb com morfologia. Exemplo: בְּ/רֵאשִׁ֖ית, `HR/Ncfsa`, `H9003/{H7225G}`. | Mostrar "TAHOT/STEPBible" no rodapé do painel Original (hoje só aparece no estudo da palavra). |
| 4 | Texto original grego (NA28 e TR) | FUNCIONA | Fonte: TAGNT (STEPBible), com o texto NA27/28 e as variantes do Textus Receptus (Scrivener 1894). Há seletor NA28/TR e a aba "TR × Crítico". **Não é SBLGNT.** O modo paralelo rotula "Grego (NA28/SBL)", o que está errado. | Trocar o rótulo "NA28/SBL" por "NA28 (TAGNT)". |
| 5 | Interlinear | PARCIAL | Funciona (`50-interlinear.png`): palavra, transliteração, glosa, Strong e código de morfologia. A glosa está **em inglês** ("In [the]", "beginning") e o código aparece cru (`V-IAI-3S`). | Rodar a tradução das glosas para PT. Mostrar a morfologia já explicada no interlinear. |
| 6 | Estudo de palavra | PARCIAL | Jo 19:30 τετέλεσται (`20-` e `22-palavra-tetelestai.png`). Mostra: lema τελέω, transliteração, G5055, morfologia em PT (verbo · perfeito · passiva · indicativo · 3ª · singular) com os termos clicáveis para a gramática, Strong, UBS/Louw-Nida em PT (5 sentidos, inclusive "pagar impostos"), campo semântico, Dodson, Abbott-Smith, LSJ, família da palavra e "28 ocorrências em 10 livros" com link. Faltam: glosa e Strong/Abbott-Smith/LSJ estão em **inglês**; a voz aparece só como "passiva" (V-RPI é médio-passivo); **não há nota sobre recibos de dívida** (ver §3.4). | Traduzir glosas e definições. Mostrar "média ou passiva" para os perfeitos médio-passivos. |
| 7 | Gramática ligada à morfologia | FUNCIONA | "perfeito" abre "Robertson, Grammar (1914) — Perfect, p. 892" com link para a página escaneada (`25-gramatica-perfeito.png`). No hebraico, "Qal" abre o texto do § 43 de Gesenius-Kautzsch. | — |
| 8 | Dicionário UBS (Louw-Nida revisado / SDBH) | PARCIAL | Abre em PT com domínios navegáveis. **Defeito de dados:** 895 definições gregas em PT terminam com um número grudado, por exemplo "final exitoso**001**" em τελέω. | Corrigir o conversor (`scripts/build-ubs.mjs`): remover o marcador `{N:001}`, hoje convertido em "001". |
| 9 | Contexto histórico | FUNCIONA (conteúdo autoral) | 66 livros e episódios, escritos para o projeto e citando fontes antigas (ex.: "Irineu, Contra as Heresias III.1.1"). Não vem de base de dados externa. | Marcar como "texto do projeto" e revisar (ver §8). |
| 10 | Comentários (Calvino, Henry, Gill, Keil-Delitzsch, Genebra, JFB, Spurgeon/Tesouro de Davi) | FUNCIONA | Rm 8:28 mostra o texto real de Calvino (latim + inglês), Henry e Gill (`13-rm8-28-comentarios.png`). Fonte: API HelloAO, em domínio público. Cada leitura gera um 404 no console (a cópia local `/data/comm` foi excluída do deploy; o app recai para a API, que funciona). Texto em inglês, com o botão "Traduzir" desativado (sem chave). | Evitar a tentativa local quando não houver cópia. Configurar a chave para a tradução. |
| 11 | Comentários Hodge, Owen e Poole | VAZIA (só link) | Aparecem como "fac-símile" com link para o Internet Archive. Não há texto. | Ver §9. |
| 12 | Confissões no versículo | FUNCIONA | Rm 8:28: Westminster 3.6, 5.7 e 20.1; Catecismo Maior 45; Heidelberg P.1 e P.26; Batista 1689 5.5 e 21.1; Filadélfia; Basileia (`11-rm8-28-Confisses.png`). Jo 19:30: Heidelberg P.80. Sl 23:1: nenhuma, com mensagem honesta. Textos em inglês. | Traduzir sob demanda (exige chave). |
| 13 | Página de cada confissão | FUNCIONA | `/confissoes/cfw` (91 mil caracteres, com provas), `/confissoes/ch` e `/confissoes/cb` abrem. 31 documentos. | Atualizar o texto da home ("mais 20 documentos" → 31). |
| 14 | Referências cruzadas | FUNCIONA | Fonte: OpenBible.info, derivado do TSK com votos de leitores, ordenado por relevância. O rodapé diz isso (`11-rm8-28-Referncias.png`). Exemplo em Rm 8:28: 1Pe 5:10. | — |
| 15 | LXX alinhada | FUNCIONA | Brenton (grego e inglês, domínio público) alinhado pelo TVTMS. Gn 1:1 e Sl 23:1 mostram o texto. Restam 141 versículos sem par em Jr/Êx/1Rs/Pv, a maioria inexistentes na LXX. | — |
| 16 | TR × crítico | FUNCIONA | Aba presente nos três textos do NT. Explica que só lista diferenças que afetam a tradução (TAGNT). | — |
| 17 | Mapa | FUNCIONA | Jo 19: Jerusalém, Gólgota, Gabatá, Arimateia no mapa Leaflet/OSM (`12-jo19-30-Mapa.png`). Gn 1 e Rm 8: "Nenhum lugar geolocalizado", correto. Fonte: Theographic + OpenBible. Nomes de lugares misturam PT e EN ("Arimathea", "City", "Landmark"). | Traduzir tipos e completar nomes em PT. |
| 18 | Cronologia (aba Tempo e /linha-do-tempo) | PARCIAL | Funciona (501 eventos, Ussher, Theographic), mas há incoerências: Rm 8 aparece em "60 d.C." enquanto o Contexto diz "c. 57 d.C."; Jo 1 aparece como "Origens — 4003 a.C. a 5 d.C." (`12-jo19-30-Tempo.png`). | Mostrar "data da narrativa (Ussher)" × "data da escrita" lado a lado, ou alinhar à data do Contexto. |
| 19 | Pessoas | FUNCIONA (com ressalvas) | 3.068 pessoas, busca "Jesus" → "Jesus Christ 1831 vv." Nomes e parentescos em inglês e minúsculas ("filho(a) de joseph"). | Nomes em PT (já existe `names-pt.ts` para parte deles) e capitalização. |
| 20 | Lugares | FUNCIONA | 1.296 lugares, com o dicionário de Easton (em inglês). Filtros "City Island Landmark" em inglês. | Traduzir os rótulos. |
| 21 | Biblioteca reformada | FUNCIONA (texto em inglês) | As 28 obras abrem o texto integral de CCEL/domínio público (de 0,18 a 3,9 milhões de caracteres cada), com citações ligadas aos versículos (`03-biblioteca-obra.png`). **Os títulos estão em português, o texto em inglês.** | Avisar "texto em inglês" no título de cada obra. Ver §3.3. |
| 22 | Biblioteca na aba do versículo | FUNCIONA | Rm 8:28 → Owen, *A Morte da Morte*, cap. VII. Jo 19:30 → Flavel, sermão 35 (`11-rm8-28-Biblioteca.png`). | — |
| 23 | Temas | FUNCIONA (conteúdo autoral) | `/temas/eleicao-incondicional`: 7 mil caracteres, com passagens-chave e confissões. Texto do projeto. | Revisão teológica humana (ver §8). |
| 24 | Livros (introduções) | FUNCIONA | `/livros/romanos`: capítulos e introdução histórica. | — |
| 25 | Planos de leitura | FUNCIONA | 9 planos, progresso salvo no aparelho, "Devocional de hoje" (Spurgeon, *Manhã e Noite*, em inglês). | — |
| 26 | Busca de texto (página /busca) | PARCIAL | "amor" → 359 resultados. "Jo 19" → "Referência detectada" (`30-busca-Jo19.png`), mas o link leva a **Jó**. "G5055" → "Número Strong detectado: abrir verbete" (`30-busca-G5055.png`). **Lema grego "τελέω" e transliteração "tetelestai" → 0 resultados**: a busca só olha as traduções, não o original. "propiciação" → 0 (a Bíblia Livre não usa a palavra). | Indexar o original (lema, forma e transliteração) e ligar ao verbete. Ver o erro "Jo" na linha 27. |
| 27 | Campo "Passagem" do topo | **QUEBRADA** em parte | "João 19" e "Rm 8:28" abrem certo. **"Jo 19" abre Jó 19** (`/estudo/jo-livro/19`): a abreviação brasileira padrão de João é "Jo", mas o app ignora o acento e casa com "Jó". "G5055" e "amor" no topo **não fazem nada** (ficam na home, sem mensagem). | Tratar "Jo" como João e só "Jó"/"Job" como Jó. Mandar o que não for referência para `/busca?q=`. |
| 28 | Léxico (`/lexico/G5055`) | FUNCIONA | Verbete completo, com 17 links para versículos e a lista de ocorrências por livro. | — |
| 29 | Notas por versículo | FUNCIONA (local) | A nota "Teste de auditoria" foi salva em Rm 8:28 e apareceu em `/notas` com data (`41-notas.png`). Ficou só no navegador. | — |
| 30 | Sincronização (Supabase, link mágico) | **QUEBRADA até ajuste** | O formulário "Receber link" aparece. Projeto, tabelas e RLS existem. Como o Site URL e as Redirect URLs não foram ajustados no Supabase, o link do e-mail volta para `localhost:3000`. Não enviei e-mail no teste. | O Thiago ajusta Authentication > URL Configuration. |
| 31 | Destaques coloridos | FUNCIONA (local) | Bolinhas de cor no painel. Ao lado delas há um "✕" (remover destaque) e outro "×" (fechar), que confundem. | Trocar o "✕" por "sem cor" ou ícone de borracha. |
| 32 | Exportar PDF (`/imprimir`) | FUNCIONA | Rm 8:28: texto, original, contexto, confissões e comentários (24 mil caracteres). Mesmos 404 de console do item 10. O ícone "⎙" no painel não é óbvio. | Rótulo "PDF". |
| 33 | Assistente IA | VAZIA (desativado) | Mostra "desativado porque ANTHROPIC_API_KEY não foi definida… configure a variável **na Vercel**". O texto está desatualizado: o app está na Cloudflare. | Corrigir para `npx wrangler secret put ANTHROPIC_API_KEY`. |
| 34 | Tradução automática (léxicos e comentários) | VAZIA (desativada) | Botão "Traduzir para português" responde "Tradução desativada". As glosas PT do léxico nunca foram geradas. | Configurar a chave e rodar `scripts/translate-lexicon.mjs`. |
| 35 | ESV | VAZIA (sem chave) | `/api/esv` responde 503. Em inglês o app mostra a BSB com aviso. | `npx wrangler secret put ESV_API_KEY`. |
| 36 | Idiomas PT/EN/ES | FUNCIONA | Interface, nomes dos livros, morfologia e versões trocam. Conteúdo longo continua em PT. | — |
| 37 | Tamanho da letra A−/A+ | FUNCIONA | 6 níveis, salvo no aparelho. | — |
| 38 | Tema escuro | FUNCIONA | O botão ☾ ativa (`40-tema-escuro.png`). Contraste bom. | — |
| 39 | PWA instalável | FUNCIONA | Manifest e ícones presentes. Service worker registrado e controlando a página. | — |
| 40 | Offline | FUNCIONA | Com a rede desligada: Sl 23, Rm 8 e Jo 19:30, já visitados, abriram. Obadias, não visitado, mostrou "Sem conexão… baixe a Bíblia em Notas" (`42-offline.png`). | — |
| 41 | Pronúncia 🔊 | NÃO VERIFICÁVEL no teste automático | O botão existe. Usa a voz grega ou hebraica do aparelho (no headless não há voz). | Testar num celular real. |
| 42 | Botões do Logos | FUNCIONA (link) | "Abrir passagem no Logos" e BDAG/Louw-Nida/TDNT/HALOT presentes. Não abri o app Logos neste teste. | — |
| 43 | Fontes e licenças (`/fontes`) | FUNCIONA, com **um erro** | Lista todas as fontes. Diz "Todo o conteúdo usa textos de domínio público ou com licenças abertas", o que é verdade. A home e o README chamam a Bíblia Livre de "Almeida revista" sem dizer que **não** é domínio público (ver §3.1). | Deixar a licença CC BY 3.0 BR e os autores visíveis no rodapé da leitura. |
| 44 | Fonte no rodapé de cada estudo | PARCIAL | Comentários, Confissões, Referências, Mapa, LXX, UBS e LSJ mostram a fonte. **A aba Original e a tela de leitura não mostram a fonte do texto** (nem Bíblia Livre/CC BY nem TAHOT/TAGNT). | Rodapé fixo: "Texto: Bíblia Livre (CC BY 3.0 BR) · Original: TAHOT/TAGNT (STEPBible, CC BY 4.0)". |

---

## 2. Dados e fontes (pergunta 1)

- **Hebraico:** TAHOT (Tyndale House/STEPBible, CC BY 4.0), que é o WLC (Códice de Leningrado) do OpenScriptures/morphhb, com morfologia completa e Strong desambiguado (H7225G). Inclui o aramaico, rotulado.
- **Grego:** TAGNT (STEPBible, CC BY 4.0), base NA27/28, com a marcação de cada palavra presente ou ausente no Textus Receptus (Scrivener 1894) e no Bizantino. O TR está disponível. **Não é SBLGNT.**
- **Interlinear e léxico:** usam o STEPBible para Strong, lema, transliteração e glosa contextual. A glosa está em **inglês** (e espanhol para o grego). **Não há glosa em português** enquanto a tradução não rodar.
- **LXX:** alinhada por versículo (Brenton + TVTMS, validado). Não traz morfologia da LXX.
- **Tradução portuguesa:**
  - A "Bíblia Livre" (eBible `porbr2018`) é uma revisão da Almeida feita por Diego Santos, Mario Sérgio e Marco Teles (2018), sob **Creative Commons Atribuição 3.0 Brasil**. **Não é domínio público**, mas é aberta e exige atribuição.
  - A Bíblia Portuguesa Mundial (`porbrbsl`) é domínio público.
  - **Não há** Almeida antiga em domínio público (ex.: Almeida 1753/1819 original) no app.
- **Referências cruzadas:** OpenBible.info (derivado do TSK + votos de leitores, CC BY).
- **Fontes no rodapé:** presentes na maioria das abas e ausentes na leitura e no Original (item 44).

## 3. Confissões (pergunta 2)

| Documento | Ligação aos versículos | Como |
|---|---|---|
| Westminster (CFW, Maior, Breve) | Sim, pelos textos-prova oficiais | CFW 172/172 seções com provas; Maior 194/196; Breve 107 (provas de 1648) |
| Heidelberg | Sim, provas oficiais | 127/129 perguntas |
| Batista 1689 | Sim | 159/160 parágrafos; provas do Wikisource, 89% iguais às da Filadélfia |
| **Belga** | **Parcial** | A fonte (Creeds.json) não traz as provas. Só 110 ligações, tiradas de referências citadas no próprio texto |
| **Dort** | **Parcial** | Mesma situação: 103 ligações tiradas do texto, sem os textos-prova |

Rm 8:28 mostra Westminster (3.6, 5.7, 20.1), Catecismo Maior 45, Heidelberg (P.1, P.26), Batista 1689 (5.5, 21.1), Filadélfia e Basileia.

**Correção possível:** buscar uma edição da Belga e de Dort com os textos-prova marginais (ex.: as da CRC/URC, ou a de Schaff, que tem as referências). Ver §9.

## 4. Biblioteca (pergunta 3)

Todas as 28 obras abrem o **texto integral** (fonte CCEL), dividido em seções. Nenhuma é só capa. **O texto está em inglês**, com título em português.

| Autor pedido | Situação |
|---|---|
| Calvino | Texto: *Institutas* (100 seções, 3,9 M caracteres). Comentários de Calvino com texto, no painel. |
| Matthew Henry | Não está na biblioteca. Comentário completo com texto, no painel (HelloAO). |
| Gill | Texto: *Corpo de Divindade Doutrinária* e *Prática*. Comentário com texto, no painel. |
| Owen | Texto: 5 obras (*Morte da Morte*, *Mortificação*, *Comunhão*, *Pecado que habita*, *Glória de Cristo*). Comentário a Hebreus: **só link** (fac-símile). |
| Bunyan | Texto: *O Peregrino*, *Graça Abundante*. |
| Edwards | Texto: *Afeições Religiosas*, *Liberdade da Vontade*. |
| Hodge | Texto: *Teologia Sistemática*, 3 vols. Comentários (Rm, Ef, 1–2 Co): **só link** (fac-símile). |
| Spurgeon | Texto: *Somente pela Graça*, *Manhã e Noite*. *Tesouro de Davi* no painel dos Salmos. |

**Atenção a direitos:** Berkhof, *Systematic Theology*, é a edição revista (prefácio diz "mais de quinze anos" desde 1938, ou seja, c. 1949–1953). O CCEL a hospeda, mas o status de domínio público dessa edição deve ser conferido antes de divulgar o app.

## 5. Estudo de palavra (pergunta 4) — τετέλεσται em Jo 19:30

O painel mostra:
- lema τελέω, transliteração *tetelestai*/*teléō*, Strong G5055, 28 ocorrências em 10 livros (com links);
- morfologia `V-RPI-3S` explicada como **perfeito, passiva, indicativo, 3ª, singular**, com "perfeito" abrindo Robertson p. 892;
- glosa contextual "It has been finished." (inglês) e "Ha sido completado" (espanhol);
- UBS em PT, com o sentido 5 "pagar impostos" (L-N 57.178);
- Strong: "discharge (a debt)"; Abbott-Smith §3 "to pay"; LSJ: "of money, to be paid".

**Nota sobre recibos de dívida ("pago integralmente"): não existe no app.** Nenhuma fonte carregada afirma isso para Jo 19:30. A ideia vem de Moulton & Milligan, *Vocabulary of the Greek Testament* (1930), que registra τετέλεσται em recibos de impostos em papiros. Essa obra não está no app. Ela é domínio público nos EUA, mas não tem texto digital estruturado aberto. A leitura teológica "pago" para Jo 19:30 também é contestada por vários exegetas. **Não há fonte aberta já integrada para isso; não deve ser escrita sem citar MM com página.**

## 6. Busca (pergunta 5)

| Consulta | Onde | Resultado |
|---|---|---|
| "Jo 19" | topo | **Abre Jó 19 (errado)** |
| "Jo 19" | /busca | "Referência detectada: abrir Jo 19", mas o link leva a **Jó** |
| "João 19" | topo | Abre João 19 (certo) |
| "amor" | /busca | 359 resultados (certo) |
| "amor" | topo | **Nada acontece** |
| "G5055" | /busca | Oferece abrir o verbete (certo) |
| "G5055" | topo | **Nada acontece** |
| "τελέω" (lema) | /busca | **0 resultados**: o original não é pesquisável |
| "tetelestai" | /busca | **0 resultados** |

## 7. UX (pergunta 6)

- **Leitura limpa:** sim. Tipografia serifada grande, boa no celular (`51-leitura-limpa.png`).
- **Tema escuro:** existe e funciona.
- **Notas:** salvam localmente. A sincronização depende do ajuste do Site URL no Supabase (item 30).
- **PWA e offline:** funcionam para o que foi visitado. Há download da Bíblia inteira em Notas.
- **Pontos fracos:**
  - dois "X" lado a lado no cabeçalho do painel;
  - ícone "⎙" sem rótulo;
  - na tela de 390 px, o seletor de versão e o A−/A+ ocupam duas linhas acima do texto;
  - as 11 abas do painel exigem rolagem lateral (Mapa, Tempo, LXX e Assistente ficam escondidos).

## 8. Português da interface e qualidade (perguntas 7 e 8)

**Em inglês na interface PT:**
- glosas do interlinear e do léxico;
- definições de Strong, Abbott-Smith e LSJ;
- textos das confissões, comentários e biblioteca;
- nomes de pessoas ("Jesus Christ", "filho(a) de joseph"), tipos de lugar ("City", "Landmark");
- Easton e o devocional de Spurgeon.

**Termos técnicos sem explicação:** "TR × Crítico", "LXX", "Strong", "L-N 68.22", "V-RPI-3S", "TVTMS", "Abbott-Smith", "dStrong". Sugestão: um "?" com uma frase em português em cada um.

**Textos desatualizados ou errados:**
- Assistente manda configurar "na Vercel";
- home diz "mais 20 documentos" (são 31);
- rótulo "NA28/SBL";
- 895 definições UBS com "001" no fim.

**Conteúdo possivelmente inventado ou não verificável:**
- Contexto histórico e Temas são **textos autorais do projeto**. Citam fontes antigas (Irineu, Papias, Eusébio) e datas, mas não estão ligados a uma obra de referência verificável. Exemplo: "Páscoa de 30 ou 33 d.C." e "c. 57 d.C." estão corretos no consenso, mas a aba Tempo dá outra data (60 d.C., Ussher). Recomendo revisão humana e um selo "texto do projeto, revisão pendente".
- Não encontrei página fingindo conteúdo: as vazias dizem "desativado", "nenhuma confissão cita" ou "nenhum lugar geolocalizado".
- Hodge/Owen/Poole estão honestamente como "fac-símile".

---

## 9. O que corrigir, em ordem de prioridade

1. **"Jo" abre Jó** no topo e na busca (abreviação mais usada no Brasil para João). Correção simples no parser de referências.
2. **Campo do topo sem resposta** para palavras e Strong: mandar para `/busca?q=`.
3. **Glosas e definições em português:** rodar `scripts/translate-lexicon.mjs` (precisa da `ANTHROPIC_API_KEY`, cerca de US$ 30–40). Até lá, deixar claro "glosa em inglês".
4. **Licença da Bíblia Livre:** corrigir "Almeida… domínio público" onde aparecer e pôr "Bíblia Livre © 2018 Diego Santos, Mario Sérgio e Marco Teles, CC BY 3.0 BR" no rodapé da leitura. Ver se o Thiago quer uma Almeida realmente em domínio público como padrão (§10).
5. **Fonte no rodapé** da leitura e da aba Original (TAHOT/TAGNT).
6. **Defeito "001"** nas definições UBS (conversor).
7. **Busca no original** (lema, transliteração e forma grega/hebraica).
8. **Supabase:** o Thiago ajusta o Site URL e as Redirect URLs. Depois, testar o link mágico de verdade.
9. **Textos desatualizados:** Assistente/"Vercel", "20 documentos", "NA28/SBL", "passiva" → "média ou passiva" no perfeito.
10. **Cronologia × Contexto:** datas conflitantes.
11. **UX do painel:** rótulos no lugar de "⎙", um só "X", explicações curtas dos termos técnicos.
12. **Nomes em PT** para pessoas e lugares.
13. **Belga e Dort com textos-prova oficiais.**
14. **Revisão teológica humana** de Contexto e Temas.
15. **Confirmar direitos do Berkhof.**

## 10. O que não dá para fazer só com fonte aberta (e por quê)

- **Almeida antiga em domínio público como texto padrão:** existem digitalizações da Almeida 1819/1848 (ex.: a "Almeida Corrigida e Revisada" antiga), mas não há versão aberta, conferida e com versículos estruturados, que eu tenha confirmado. A ARC e a ARA atuais são da SBB e têm direitos. A Bíblia Livre é aberta, mas CC BY, não domínio público.
- **BDAG, HALOT, TDNT, NIDNTTE:** têm direitos. Só dá para ter links (Logos), como hoje.
- **SBLGNT:** é aberto (licença SBLGNT), mas o app usa o TAGNT. Trocar não traz ganho sem perder a marcação TR × crítico.
- **Nota de "recibo de dívida" para τετέλεσται:** vem de Moulton & Milligan (1930) e dos papiros. MM não tem edição digital aberta estruturada; escrever a nota sem essa fonte seria inventar.
- **Thayer e o léxico de Gesenius:** só existem como scans com OCR, sem texto estruturado aberto.
- **Comentários de Hodge, Owen (Hebreus) e Poole com texto por versículo:** só OCR. Num teste, o OCR do Hodge ligava comentário ao versículo errado (Rm 7:7 caiu em 8:31). Sem revisão humana, só dá para manter o link.
- **Confissões em português:** as traduções correntes (Cultura Cristã, CEP, Os Puritanos etc.) têm direitos. Em domínio público e estruturado há o inglês; a saída é a tradução automática sob demanda, sinalizada.
- **Pronúncia gravada:** não há áudio aberto de lemas gregos e hebraicos. A voz sintetizada depende do aparelho.

---

## 11. Correções aplicadas (10/12/2026)

Commit `ae965a8` e seguinte, em `main`; publicado em https://biblia-reformada.dockplusai.workers.dev. Retestado no app publicado em viewport de celular (390×844, Playwright, sem service worker). Prints em `docs/auditoria/correcoes/`, resultados brutos em `retest.json` e `retest2.json`. Nenhum erro 4xx/5xx nem erro de JavaScript durante o reteste.

| # | Item | O que foi feito | Verificação no app publicado |
|---|------|-----------------|------------------------------|
| 1 | "Jo" = João | `Jo` é João no topo e na /busca; só `Jó`/`Job` é Jó. Livros de um capítulo aceitam "Jd 3" como versículo. 43 abreviações testadas (Jo, Jó, Job, Jz, Js, Jr, Jl, Jn, Jd, 1Jo–3Jo, Tg etc.). | `Jo 19` → `/estudo/joao/19`; `Jó 1` → Jó; `Jz 4` → Juízes; `Jd 3` → `/estudo/judas/1?v=3`. |
| 2 | Campo do topo | O que não é referência vai para `/busca?q=`. Placeholder: "Passagem ou palavra". | `graça` e `G5055` → `/busca?q=…`. |
| 4 | Licença da Bíblia Livre | Removido "domínio público"/"Almeida revista". Rodapé: "Bíblia Livre © 2018 Diego Santos, Mario Sérgio e Marco Teles, CC BY 3.0 BR". README corrigido. | Rodapé nas 5 passagens (`01-*`, `04-rodape-leitura.png`). |
| 5 | Fonte do original | Rodapé da aba Original: TAHOT (Leningrado/OSHB) e TAGNT (NA27/28 + TR), Tyndale House/STEPBible, CC BY 4.0. | `02-*-original-fonte.png` (5 passagens). |
| 6 | "001" nas definições UBS | O conversor descarta os marcadores de nota `{N:…}` e converte `{D:…}` em "L-N …". Dados regenerados nos 3 idiomas. | τελέω sem "001" (`05c-ubs-sem-001.png`). |
| 7 | Busca no original | Índice `orig-index.json` (154.316 formas, 18.062 lemas) gerado dos dados TAHOT/TAGNT, do léxico e das transliterações. Aceita lema, forma com ou sem acentos/pontos e transliteração. Liga ao verbete com todas as ocorrências. | `tetelestai` e `τελεω` → τελέω G5055; `בראשית` → H7225 (`07-busca-*.png`). |
| 9 | Textos desatualizados | Assistente: `npx wrangler secret put ANTHROPIC_API_KEY`. Home: número lido de `docs.json` (31 documentos). "NA28 · TAGNT". Perfeito e mais-que-perfeito M/P: "média ou passiva". | τετέλεσται: "Voz: média ou passiva" (`05-*`). Home: "mais 26 documentos (31 ao todo)". `14-assistente.png`. |
| 10 | Cronologia × Contexto | A aba Tempo mostra "Data da narrativa (Ussher)" ou, nas cartas, "Data da escrita segundo Ussher". Mostra também "Data da escrita (estimativas modernas)", com uma nota de que são fontes diferentes. Intervalos muito longos (Jo 1) não recebem nome de era. No Contexto, o campo passou a "Data da escrita e período". | `03-rm8-28-tempo.png` (Ussher 60 d.C. × c. 57 d.C., rotulados) e `03-jo1-1-tempo.png`. |
| 11 | UX do painel | "sem cor" no lugar do ✕; rótulo "PDF"; um só botão fechar (×). Botão "?" com uma frase em português para TR × Crítico, LXX, Strong, L-N, morfologia, TVTMS, Abbott-Smith e dStrong. | `01-*-painel.png`, `05b-morfologia-glossario.png`, `06-variantes-glossario.png`. |
| 12 | Nomes em português | Mapa de formas portuguesas. Cada uma foi conferida no texto da Bíblia Livre/BPM (`scripts/check-names-pt.py`: 307 de 307 encontradas; "Calvário" virou "Caveira", a forma da Almeida). Qualificadores do Theographic traduzidos por regra fixa ("son of X" → "filho de X"). Tipos de lugar em português (Cidade, Região, Monte, Rio, Porta…). "filho/filha de" mostra o nome do pai com maiúscula e na forma PT. Nomes sem forma conhecida ficam como na fonte. | `08-lugares.png`, `09-pessoas.png` ("Jesus Cristo · filho de José", "Jacó · filho de Isaque"). |
| 13 | Belga e Dort com textos-prova | **Belga:** 700 referências, extraídas das notas marginais do texto francês de 1580/1619 em Philip Schaff, *The Creeds of Christendom*, vol. III (1882, domínio público), CCEL: https://ccel.org/ccel/schaff/creeds3/creeds3.iv.viii.html (`scripts/build-belgic-proofs.mjs`). Ligadas a 34 dos 37 artigos; os arts. 4–6 (cânon) não têm notas. **Dort:** Schaff traz os Cânones em latim e inglês sem notas marginais. Não achei edição aberta confiável com textos-prova, então ficam só as passagens citadas no próprio texto, e a página diz isso. | `10-belga.png` (fonte citada); Rm 8:28 → Confissões inclui a Belga (`11-*`). |
| 14 | Selo de revisão | "texto do projeto, revisão pendente" no Contexto (livro e episódios) e nos Temas (índice e cada tema). Nenhum texto teológico foi alterado. | `12-contexto-selo.png`, `13-tema-selo.png`. |
| 15 | Berkhof | Retirado. A cópia da CCEL é a edição revisada (prefácio de 1/8/1949, *print basis* Banner of Truth 1969), derivada da edição Eerdmans de 1941. Berkhof morreu em 1957: no Brasil (vida + 70 anos) a obra só entra em domínio público em 2028. Nos EUA, a edição de 1941 pode ter tido o registro renovado, e a Eerdmans continua a publicá-la com aviso de copyright. O rótulo "Public Domain" da CCEL não basta para considerá-la claramente livre. | A biblioteca tem 27 obras, sem Berkhof; `/biblioteca/teologia-berkhof` mostra a página "não encontrada" (o Worker responde com status 200 por causa do streaming). |
| — | 404 de /data/comm | Em produção os comentários vão direto à API HelloAO. A cópia local só é tentada em desenvolvimento, porque o deploy a exclui. | Aba Comentários das 5 passagens sem nenhum 404. |
| — | "em inglês" | Marcado em: glosas (lista palavra por palavra, interlinear, busca), Strong, Abbott-Smith, BDB, Dodson, LSJ, Easton, notas de lugares, apelidos de pessoas e descrições de eventos da cronologia. Confissões e comentários já diziam "texto em inglês". | Prints `02-*`, `03-*`, `05-*`. |

### O que continua faltando, e por quê

- **Tradução das glosas e dos léxicos (item 3).** Ficou fora do escopo, porque depende de chave de tradução/LLM ou de revisão humana. Até lá, tudo está marcado "em inglês".
- **Supabase (item 8).** Depende do Thiago: Site URL e Redirect URLs no painel do Supabase.
- **Assistente.** Depende do Thiago: `npx wrangler secret put ANTHROPIC_API_KEY`.
- **Nomes de pessoas e lugares raros.** Ficam na forma inglesa do Theographic porque não há forma PT conferida, e a regra era não inventar. Qualificadores fora dos padrões fixos também ficam em inglês (ex.: "José (Mary's Husband)").
- **Dort sem textos-prova marginais.** Não existe edição aberta confiável com essas notas (veja o item 13).
- **Contexto e Temas.** Continuam como "revisão pendente" até a revisão de um teólogo.
- **Datas de Ussher e datas modernas.** Divergem por natureza. Agora estão rotuladas como fontes distintas, mas não foram harmonizadas.
