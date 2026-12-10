# Relatório v1 — Bíblia Reformada

Branch: `thiagoaai/biblia-v1` (commits b2a2b7a, 5a3b208)

## O que funciona (com dados reais, AT e NT)
- Busca de passagens em PT/EN com abreviações (João 3:16, Rm 8:28-30, Gn 22, 1 Co 13.4-7, John 3 16, Sl 23), intervalos, capítulo anterior/seguinte e seletor de capítulos.
- Texto paralelo: Bíblia Livre (Almeida 1819 revista, TR, CC BY), Bíblia Portuguesa Mundial (domínio público), KJV 1769, hebraico WLC (RTL, com/sem acentos) e grego (NA28 ou Textus Receptus 1894).
- Modo interlinear (palavra, transliteração, glosa, Strong, morfologia) para AT e NT.
- Estudo de palavra ao clicar: lema, transliteração, pronúncia, Strong desambiguado, morfologia em português (hebraico/aramaico e grego), partes da palavra (prefixos/sufixos hebraicos), glosa, dicionário de Strong, Abbott-Smith com refs clicáveis, etimologia navegável, todas as ocorrências com gráfico por livro e preview do versículo.
- TR × texto crítico por versículo (marca ≠ no versículo, aba dedicada) — já adiantado do estágio 2.
- Contexto histórico curado dos 66 livros (autor, data, destinatários, cenário, contexto político/cultural, propósito, lugares, leitura reformada, fontes) + ~50 episódios.
- Comentários integrais: Calvino, Matthew Henry, John Gill, Keil-Delitzsch, notas de Genebra, JFB (por intervalo de versículos).
- 25 confissões/catecismos/credos indexados por versículo (WCF, CMW, BCW com provas de 1648, Heidelberg, Belga, Dort, LBCF 1689, Segunda Helvética, Escocesa, Galicana etc.) com páginas completas.
- Referências cruzadas OpenBible/TSK com texto em PT.
- Notas por passagem (localStorage; Supabase opcional com magic link e RLS), página de notas com busca/exportação.
- Página Fontes e licenças, tema claro/escuro, layout mobile, impressão.
- `npm run build` limpo (Next 16.5, Turbopack).

## Como rodar
npm install && npm run dev → http://localhost:3000

## Screenshots
docs/screenshots/v1-passagem-joao-3-16.png, v1-estudo-palavra-agapao.png, v1-interlinear-hebraico-gn22.png, v1-confissoes-rm8.png, v1-celular-salmo23.png, v1-inicio.png

## Deixado de fora / limitações
- Glosas lexicais em inglês (Tyndale/Strong/Abbott-Smith) + espanhol no NT; não há léxico aberto em português. Proposta: tradução sob demanda pelo assistente IA.
- Definições hebraicas do Abridged BDB (Online Bible) não usadas por exigirem permissão; uso Strong (PD) + glosas Tyndale.
- Comentários vêm da Free Use Bible API (gratuita); `npm run data:commentaries` deixa tudo offline (~180 MB, fora do git).
- Savoy e Consenso Helvético não incluídos (as edições do repositório usado têm copyright).
- Textos das confissões e comentários em inglês (originais em domínio público).

## Proposta de deploy (aguardando autorização)
Criar repositório no GitHub e importar na Vercel (Next.js, sem config extra); variáveis opcionais: NEXT_PUBLIC_SUPABASE_URL/ANON_KEY, ANTHROPIC_API_KEY.
