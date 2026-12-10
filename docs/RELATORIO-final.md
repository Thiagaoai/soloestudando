# Bíblia Reformada — relatório dos estágios 2 a 8

Branch `thiagoaai/biblia-v1` (worktree local; nada foi enviado a remoto nem publicado na Vercel).
Rodar: `npm install && npm run dev` → http://localhost:3000 · Build: `npm run build` (162 páginas, limpo) · Lint: 0 erros.

## Entregue por estágio (cada um verificado no navegador antes do seguinte)
1. **v1** — ver docs/RELATORIO-v1.md.
2. **LXX + TR × crítico** — Septuaginta (grego e inglês de Brenton, domínio público) alinhada aos versículos hebraicos por regras TVTMS testadas contra o próprio texto (Sl 51:1 = LXX 50:3; Jl 2:28 = LXX 3:1; Ne = 2 Esdras 11+), coluna "LXX" no texto paralelo e aba "LXX" com leitura na numeração nativa (Jeremias). Aba "TR × Crítico" por versículo + marca ≠ (ex.: 1Jo 5:7-8 aparece como só no TR). Screenshots: e2-*.
   **Léxico aprofundado** — Strong, Abbott-Smith, Dodson (CC0), BDB 1906 com troncos verbais, TWOT, sentidos desambiguados (STEPBible), campo semântico calculado das glosas reais de cada ocorrência, raiz hebraica e família de palavras (índice OSHB), derivados/étimos navegáveis, gráfico de frequência por livro. Página /lexico/G0026.
3. **Mapas e cronologia** — aba "Mapa" (Leaflet + OpenStreetMap) com os lugares do trecho; aba "Tempo" situando o capítulo nas 11 eras (cronologia de Ussher, como nos dados Theographic, com aviso das cronologias alternativas); /linha-do-tempo com 501 eventos. Screenshots: e3-*.
4. **Pessoas e lugares** — /pessoas (3.068, genealogia de avós a netos, eventos, todas as aparições, Easton 1897) e /lugares (1.296 com mapa e menções); nomes próprios clicados no original ligam à pessoa/lugar. Screenshot: e4-*.
5. **Biblioteca reformada** — 28 obras integrais de domínio público (Institutas de Calvino, Lutero, Owen ×5, Watson, Bunyan ×2, Baxter, Rutherford, Flavel, Edwards ×2, Gill ×2, Hodge ×3, Kuyper, Bavinck, Berkhof, Spurgeon ×2, Ryle, Pink, Agostinho) com ~37 mil citações bíblicas indexadas: a aba "Biblioteca" mostra quem cita os versículos em foco, com trecho e leitura completa. Treasury of David (CC0) completo nos Salmos, por versículo. Confissões agora 29 (+39 Artigos, Artigos Irlandeses, Lambeth, Savoy segundo Schaff) com busca. Autores modernos (Sproul, Piper, MacArthur, Packer, Lloyd-Jones, Beeke, Murray, Ferguson, Horton, Robertson, Frame, Schreiner, Carson, Vos, Bavinck-RD): apenas referências bibliográficas e links oficiais (Ligonier por capítulo, Desiring God, GTY, MLJ Trust, TGC) — nenhum texto copiado. Screenshots: e5-*.
6. **Temas** — 21 temas (TULIP, pacto das obras/graça/redenção, loci, solas) com passagens que abrem no estudo, seções confessionais validadas e leituras da biblioteca. Screenshot: e6-*.
7. **Assistente IA** — rota /api/assistente com o SDK oficial (`claude-opus-5-5`, pensamento adaptativo, streaming, fallback de recusa no servidor). O painel envia até ~20 fontes rotuladas (texto PT/KJV, original com morfologia, léxico, contexto, Calvino/Henry/Gill, confissões, refs) e o modelo só pode citar essas fontes [S#]. Sem ANTHROPIC_API_KEY a aba explica como ativar. Testado até a API com chave inválida (erro tratado); **não testado com chave real** (não há credencial nesta máquina).
8. **Planos, destaques, sincronização, busca, PDF** — 9 planos (Bíblia em 1 ano, NT 90 dias, Salmos, Romanos, Doutrinas…) com progresso; devocional diário de Spurgeon; destaques em 5 cores (local + Supabase); sincronização de notas e destaques via Supabase (schema em supabase/schema.sql); busca em Bíblia (3 versões), confissões e biblioteca (/busca, também detecta Strong e referências); exportação do estudo em /imprimir (texto, original, contexto, confissões, Calvino/Henry, notas → Salvar como PDF). Screenshots: e7-*, e8-*.

## Limitações / pendências honestas
- Glosas lexicais, comentários, confissões e obras da biblioteca estão em inglês (originais em domínio público); não existe léxico aberto em português. O assistente IA traduz/explica sob demanda.
- Jeremias 25–52 e partes de Êxodo 35–40, 1 Reis e Provérbios 24–31: o alinhamento versículo a versículo LXX↔hebraico fica incompleto (551 de 23.145 versículos sem par); a leitura na numeração da LXX cobre esses trechos.
- Savoy entra como as alterações à CFW (Schaff); Confissão Batista de 1644, Filadélfia (1742) e textos-prova da CFB 1689 não incluídos (não achei fonte de domínio público limpa); Consenso Helvético excluído (tradução com copyright).
- Obras da CCEL: uso pessoal/educacional conforme os termos da CCEL (republicação comercial exigiria permissão).
- Cronologia de Ussher nos anos de eventos difere das datas da introdução de alguns livros (p.ex. êxodo 1491 × 1446 a.C.) — sinalizado no app.
- Comentários (Calvino/Henry/Gill/K&D/Genebra/JFB) vêm da Free Use Bible API gratuita; `npm run data:commentaries` deixa offline (~180 MB, fora do git). Tesouro de Davi e biblioteca estão no repositório.
- Tamanho do repositório: ~130 MB de JSON em public/data.

## Deploy proposto (aguardando autorização do Thiago)
Criar repositório GitHub privado, importar na Vercel (Next.js, sem configuração), definir opcionalmente ANTHROPIC_API_KEY e NEXT_PUBLIC_SUPABASE_URL/ANON_KEY (rodar supabase/schema.sql). Não feito sem autorização.
