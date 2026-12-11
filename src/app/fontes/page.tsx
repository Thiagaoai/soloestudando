import type { Metadata } from "next";

export const metadata: Metadata = { title: "Fontes e licenças" };

type Src = { id?: string; name: string; what: string; license: string; url: string; note?: string };

const GROUPS: { title: string; items: Src[] }[] = [
  {
    title: "Textos bíblicos",
    items: [
      {
        name: "Bíblia Livre (BLIVRE)",
        what: "Tradução portuguesa revisada a partir da Almeida de 1819 (Textus Receptus), por Diego Santos, Mario Sérgio e Marco Teles (2018). Versão principal do app.",
        license: "Creative Commons Atribuição 3.0 Brasil (CC BY 3.0 BR)",
        url: "https://ebible.org/porbr2018/",
      },
      {
        name: "Bíblia Portuguesa Mundial (BPM)",
        what: "Tradução portuguesa moderna (rascunho em revisão), distribuída pelo eBible.org.",
        license: "Domínio público",
        url: "https://ebible.org/porbrbsl/",
      },
      {
        name: "Nova Bíblia Viva (Biblica® Open, 2007)",
        what: "Tradução portuguesa dinâmica completa (AT e NT), exibida sem alterações, como exige a licença. © 2007, 2010 Biblica, Inc. Usado com permissão.",
        license: "Creative Commons Atribuição-CompartilhaIgual 4.0 (CC BY-SA 4.0)",
        url: "https://ebible.org/poronbv/",
      },
      {
        name: "Bíblia Livre Para Todos (só NT)",
        what: "Novo Testamento traduzido da Free Bible Version com consulta ao grego. © 2022 Free Bible Ministry, Inc. No AT, o app mostra a Bíblia Livre.",
        license: "CC BY-SA 4.0",
        url: "https://ebible.org/porblt/",
      },
      {
        name: "A Bíblia Sagrada, Tradução para Tradutores (só NT)",
        what: "Tradução explicativa de Ellis W. Deibler, Jr. (2018); os colchetes marcam o que fica implícito no original. No AT, o app mostra a Bíblia Livre.",
        license: "CC BY-SA 4.0",
        url: "https://ebible.org/portft/",
      },
      {
        name: "King James Version (1769)",
        what: "Texto padronizado de Oxford/Cambridge, via eBible.org/CrossWire.",
        license: "Domínio público (fora do Reino Unido, onde há patente real de impressão)",
        url: "https://ebible.org/eng-kjv2006/",
      },
      {
        name: "TAHOT — Translators Amalgamated Hebrew OT",
        what: "Texto hebraico do Códice de Leningrado (WLC 4.20 via OpenScriptures, corrigido pela Tyndale House), com Strong desambiguado, morfologia (ETCBC/OpenScriptures), glosas e variantes Qere/Ketiv.",
        license: "CC BY 4.0 — Tyndale House, Cambridge / STEPBible.org",
        url: "https://github.com/STEPBible/STEPBible-Data",
      },
      {
        name: "TAGNT — Translators Amalgamated Greek NT",
        what: "Todas as palavras das edições NA27/28, SBL, Tyndale, Westcott-Hort, Tregelles, Textus Receptus (Scrivener 1894) e Bizantino, com morfologia, Strong e variantes que afetam a tradução. Base do interlinear grego e da comparação TR × texto crítico.",
        license: "CC BY 4.0 — Tyndale House, Cambridge / STEPBible.org (glosas em inglês adaptadas da Berean Study Bible, com permissão; espanhol do Marvel Bible/OpenGNT)",
        url: "https://github.com/STEPBible/STEPBible-Data",
      },
      {
        name: "Septuaginta (LXX) — texto grego e tradução inglesa de Brenton",
        what: "Texto grego da LXX editado por Sir Lancelot C. L. Brenton (1844) e sua tradução inglesa (1851), via eBible.org.",
        license: "Domínio público",
        url: "https://ebible.org/grcbrent/",
      },
      {
        name: "TVTMS — versificação (Tyndale House / STEPBible)",
        what: "Regras de correspondência entre as numerações hebraica, grega (LXX), latina e inglesa, usadas para alinhar a LXX aos versículos da Almeida/KJV. Correções manuais pontuais (Ml 4:4-6) documentadas em scripts/build-lxx.mjs.",
        license: "CC BY 4.0",
        url: "https://github.com/STEPBible/STEPBible-Data/tree/master/Versification",
      },
    ],
  },
  {
    title: "Traduções com direitos autorais (só pela API oficial, com chave)",
    items: [
      {
        name: "ARA, NAA, ARC, NTLH, TB (Sociedade Bíblica do Brasil) e NVT (Tyndale House)",
        what: "Exibidas capítulo a capítulo pela API.Bible, sem cópia no app: o texto não é guardado em cache, cada leitura é registrada no FUMS da API.Bible, o copyright devolvido pela API aparece junto do texto e o texto nunca é enviado ao assistente de IA. Só aparecem no seletor quando o servidor tem API_BIBLE_KEY e a chave dá acesso a elas (no catálogo da API.Bible são 'Standard License').",
        license: "Direitos dos editores; uso conforme os termos da API.Bible (não comercial: sem anúncios, cobrança ou assinaturas)",
        url: "https://api.bible/bibles",
      },
      {
        name: "NVI (Biblica)",
        what: "No catálogo da API.Bible a NVI em português é 'Unique License': exige acordo direto com a Biblica, Inc. Não está no app.",
        license: "Direitos da Biblica, Inc.",
        url: "https://api.bible/bibles",
      },
      {
        name: "ESV (Crossway)",
        what: "Desligada: o pedido de chave foi recusado. Se um dia houver chave, a ESV entra pela api.esv.org com as regras da Crossway: uso não comercial, no máximo um capítulo por página (menos de 500 versículos e da metade do livro), nenhum cache, aviso de copyright com link para www.esv.org e a sigla ESV, chave só no servidor e texto nunca processado por IA.",
        license: "© Crossway; termos da ESV API",
        url: "https://api.esv.org/",
      },
    ],
  },
  {
    title: "Léxicos e morfologia",
    items: [
      {
        name: "A. T. Robertson, Word Pictures in the New Testament (vols. 1–4)",
        what: "Notas versículo a versículo de Mateus a Atos e das epístolas de Paulo disponíveis no CCEL (Romanos, 1–2 Coríntios, Gálatas, Efésios, Filipenses cap. 1, 1–2 Tessalonicenses e Tito), na aba Comentários. Os vols. 5 (1932) e 6 (1933) tiveram o registro renovado em 1960 e ficam de fora; Colossenses, 1–2 Timóteo e Filemom não estão no CCEL.",
        license: "Domínio público (vols. 1–4, 1930–1931)",
        url: "https://ccel.org/ccel/robertson_at/word",
      },
      {
        name: "Thayer, Vincent, Moulton-Milligan, Cremer e Trench",
        what: "Obras de domínio público sem transcrição aberta e revisada que permita importar (só OCR de fac-símile ou sites sem licença aberta). O app oferece links: Thayer e Vincent pelo Bible Hub; Moulton-Milligan, Cremer e Trench em fac-símile no Internet Archive.",
        license: "Domínio público (só links)",
        url: "https://archive.org/details/vocabularyofgree00mouluoft",
      },
      {
        name: "TBESG / TBESH — Translators Brief lexicon of Extended Strongs",
        what: "Glosas e números Strong estendidos/desambiguados; para o grego inclui o léxico de G. Abbott-Smith (1922, domínio público).",
        license: "CC BY 4.0 — STEPBible.org. (As definições hebraicas do Abridged BDB da Online Bible não são usadas, por exigirem permissão.)",
        url: "https://github.com/STEPBible/STEPBible-Data",
      },
      {
        name: "Dicionários de Strong (grego 1890, hebraico 1894)",
        what: "Definições, etimologia e traduções da KJV, versão digital da OpenScriptures.",
        license: "Texto em domínio público; edição digital CC BY-SA (Open Scriptures)",
        url: "https://github.com/openscriptures/strongs",
      },
      {
        name: "Brown-Driver-Briggs (1906) e índice lexical OSHB",
        what: "Verbetes do léxico hebraico BDB, números do TWOT e famílias de raízes (índice lexical que liga Strong, BDB e TWOT).",
        license: "Texto do BDB em domínio público; digitização e índice Open Scriptures Hebrew Bible (CC BY 4.0)",
        url: "https://github.com/openscriptures/HebrewLexicon",
      },
      {
        name: "Léxico grego de Dodson",
        what: "Definições breves e longas de todo o vocabulário do NT.",
        license: "Domínio público (CC0) — John Jeffrey Dodson",
        url: "https://github.com/biblicalhumanities/Dodson-Greek-Lexicon",
      },
      {
        name: "Análise morfológica em português",
        what: "Explicação dos códigos de Robinson (grego) e OpenScriptures (hebraico/aramaico) escrita para este app.",
        license: "Código do próprio projeto",
        url: "https://github.com/openscriptures/morphhb",
      },
    ],
  },
  {
    title: "Comentários (texto integral em inglês)",
    items: [
      {
        id: "john-calvin",
        name: "João Calvino — Comentários",
        what: "Tradução inglesa da Calvin Translation Society (1844–1856), com a coleção integral na Christian Classics Ethereal Library.",
        license: "Domínio público",
        url: "https://ccel.org/ccel/calvin/commentaries.html",
        note: "Servido pela Free Use Bible API (bible.helloao.org); pode ser baixado localmente com npm run data:commentaries.",
      },
      { id: "matthew-henry", name: "Matthew Henry — Commentary on the Whole Bible (1708–1710)", what: "Comentário completo.", license: "Domínio público", url: "https://bible.helloao.org/docs/" },
      { id: "john-gill", name: "John Gill — Exposition of the Entire Bible (1746–1766)", what: "Comentário versículo por versículo.", license: "Domínio público", url: "https://bible.helloao.org/docs/" },
      { id: "keil-delitzsch", name: "Keil & Delitzsch — Commentary on the Old Testament (1861–1875)", what: "Comentário técnico do AT.", license: "Domínio público", url: "https://bible.helloao.org/docs/" },
      { id: "geneva", name: "Notas da Bíblia de Genebra (1560/1599)", what: "Notas marginais reformadas.", license: "Domínio público (módulo CrossWire)", url: "https://www.crosswire.org/sword/modules/ModInfo.jsp?modName=Geneva" },
      { id: "jamieson-fausset-brown", name: "Jamieson, Fausset & Brown (1871)", what: "Comentário crítico-explicativo.", license: "Domínio público", url: "https://bible.helloao.org/docs/" },
    ],
  },
  {
    title: "Imagens e música",
    items: [
      {
        id: "retrato-knox",
        name: "Knox, personagem do Solo Estudando",
        what: "Companheiro de estudo fictício, com vestuário inspirado no período da Reforma. O desenho e as poses de Knox foram criados com IA. A animação foi montada a partir de seis poses do personagem abrindo a Bíblia e baixando o olhar para ler.",
        license: "Arte criada para o Solo Estudando",
        url: "/assistente",
      },
      {
        name: "Rembrandt van Rijn, Velha lendo, provavelmente a profetisa Ana (1631)",
        what: "Pintura da página inicial. Rijksmuseum, Amsterdã (SK-A-3066), via Wikimedia Commons.",
        license: "Domínio público",
        url: "https://commons.wikimedia.org/wiki/File:Oude_lezende_vrouw,_waarschijnlijk_de_profetes_Hanna_Rijksmuseum_SK-A-3066.jpeg",
      },
      {
        name: "Música do dia",
        what: "Vídeos oficiais dos artistas no YouTube (player sem cookies), conferidos pelo oEmbed; só carregam quando a pessoa aperta Play. A letra não é reproduzida.",
        license: "Direitos dos artistas; incorporação oficial do YouTube",
        url: "https://www.youtube.com/t/terms",
      },
    ],
  },
  {
    title: "Biblioteca reformada",
    items: [
      {
        name: "Christian Classics Ethereal Library (CCEL)",
        what: "Textos integrais de domínio público: Institutas de Calvino (trad. Beveridge), Lutero, Owen, Watson, Bunyan, Baxter, Rutherford, Flavel, Edwards, Gill, Hodge, Kuyper, Bavinck, Spurgeon, Ryle, Pink e Agostinho. Divididos em seções, com as citações bíblicas indexadas por versículo.",
        license: "Obras em domínio público nos EUA; a CCEL autoriza uso pessoal, educacional e sem fins lucrativos (republicação comercial exige permissão).",
        url: "https://ccel.org/about/copyright.html",
      },
      {
        id: "spurgeon-tod",
        name: "The Treasury of David — edição Markdown",
        what: "Comentário completo de C. H. Spurgeon aos Salmos, por versículo, com notas e sugestões ao pregador.",
        license: "CC0 (lyteword/chspurgeon-tod); texto original em domínio público",
        url: "https://github.com/lyteword/chspurgeon-tod",
      },
      {
        name: "Autores modernos (Sproul, Piper, MacArthur, Packer, Beeke e outros)",
        what: "Apenas referências bibliográficas e links para os recursos gratuitos oficiais (Ligonier, Desiring God, Grace to You, MLJ Trust, The Gospel Coalition). Nenhum texto protegido é reproduzido.",
        license: "Obras protegidas por direitos autorais — não copiadas",
        url: "/biblioteca",
      },
    ],
  },
  {
    title: "Confissões, catecismos e credos",
    items: [
      {
        name: "Creeds.json",
        what: "Confissão de Westminster, Catecismo Maior, Heidelberg, Confissão Belga, Cânones de Dort, Confissão Batista de 1689, Segunda Helvética, Escocesa, Galicana, catecismos batistas e credos antigos, com textos-prova em formato OSIS.",
        license: "Textos em domínio público; dados sob Unlicense. Excluídos do app os documentos marcados com copyright no repositório (Savoy na edição moderna, Consenso Helvético na tradução de 1990).",
        url: "https://github.com/NonlinearFruit/Creeds.json",
      },
      {
        name: "P. Schaff, Creeds of Christendom, vol. III (1877) e Wikisource",
        what: "Artigos Irlandeses (1615), Artigos de Lambeth (1595), alterações da Declaração de Savoy (1658) em relação a Westminster; 39 Artigos (Book of Common Prayer, 1863, Wikisource).",
        license: "Domínio público",
        url: "https://ccel.org/ccel/schaff/creeds3",
      },
      {
        name: "UBS Dictionary of the Greek New Testament e UBS Dictionary of Biblical Hebrew (SDBH)",
        what: "Dicionários semânticos da UBS em português, inglês e espanhol, com domínios e todas as referências. Grego: UBS Dictionary of New Testament Greek, © United Bible Societies, 2023, adaptado do Semantic Dictionary of Biblical Greek (© UBS 2018-2023), por sua vez adaptado de Louw & Nida, Greek-English Lexicon of the New Testament: Based on Semantic Domains (© UBS 1988, 1989). Hebraico: UBS Dictionary of Biblical Hebrew, © United Bible Societies, 2023, adaptado do Semantic Dictionary of Biblical Hebrew (© 2000-2023 UBS). Algumas definições em português do hebraico foram traduzidas por IA pela própria UBS e vêm marcadas.",
        license: "CC BY-SA 4.0",
        url: "https://github.com/ubsicap/ubs-open-license",
      },
      {
        name: "Liddell–Scott–Jones, A Greek-English Lexicon (1940)",
        what: "Verbetes do LSJ ligados aos lemas gregos do app (8.225 números de Strong). Edição digital da Perseus Digital Library (www.perseus.tufts.edu), repositório PerseusDL/lexica (CTS_XML_TEI/perseus/pdllex/grc/lsj).",
        license: "CC BY-SA 4.0 (Perseus Digital Library)",
        url: "https://github.com/PerseusDL/lexica",
      },
      {
        name: "Gramáticas: Gesenius–Kautzsch (1910) e A. T. Robertson (1914)",
        what: "Tocar num termo da morfologia abre a gramática: no hebraico, o texto do § de Gesenius' Hebrew Grammar (ed. Kautzsch, trad. Cowley, Wikisource); no grego, a página de Robertson, A Grammar of the Greek New Testament in the Light of Historical Research, no Internet Archive (o texto digital dessa obra é OCR com o grego corrompido).",
        license: "Domínio público",
        url: "https://en.wikisource.org/wiki/Gesenius%27_Hebrew_Grammar",
      },
      {
        name: "Comentários em fac-símile: Hodge, Owen, Poole",
        what: "Charles Hodge (Romanos, Efésios, 1–2 Coríntios), John Owen (Hebreus) e Matthew Poole (Annotations, 1700) só existem como imagens digitalizadas com OCR sem divisão confiável por versículo; o painel de comentários traz o link para cada obra no Internet Archive.",
        license: "Domínio público",
        url: "https://archive.org/",
      },
      {
        name: "Berean Standard Bible (BSB) e Reina-Valera 1909",
        what: "Textos em inglês (BSB, 2023) e espanhol (Reina-Valera 1909) via eBible.org.",
        license: "Domínio público",
        url: "https://ebible.org/",
      },
      {
        name: "English Standard Version (ESV), sob demanda",
        what: "Quando o servidor tem uma chave, o texto vem da API oficial da Crossway, um capítulo por vez, sem cópia guardada (os termos limitam o cache a 500 versículos e exigem uso não comercial, o aviso de copyright e o link para esv.org). Sem a chave, o app usa a BSB.",
        license: "© Crossway — uso pela API oficial",
        url: "https://api.esv.org/",
      },
      {
        name: "Logos Bible Software (links)",
        what: "Botões que abrem BDAG, HALOT, Louw-Nida e TDNT no app do Logos, e referências a Turretin, Brakel e Bavinck com link para a loja. Nenhum texto dessas obras está no app.",
        license: "Apenas links (recursos do usuário no Logos)",
        url: "https://www.logos.com/",
      },
      {
        name: "Confissões batistas: Londres 1644, Filadélfia 1742 e textos-prova da 1689",
        what: "1644: texto e notas de margem da The Reformed Reader (W. Pugh), conferidos com o Modern History Sourcebook da Fordham University (concordância de 82% nas provas; a Fordham segue uma edição modernizada). Filadélfia (1742): The Reformed Reader, texto conferido com a Baptist History Homepage. Provas da 1689: Wikisource, conferidas com as da Filadélfia (89% de concordância). Relatório em /data/conf/_batistas.json.",
        license: "Domínio público pela idade (1644, 1689, 1742)",
        url: "https://www.reformedreader.org/ccc/pctoc.htm",
      },
      {
        name: "Breve Catecismo de Westminster com textos-prova (1648)",
        what: "Perguntas, respostas e textos-prova originais.",
        license: "Domínio público (transcrição de thewestminsterstandard.org)",
        url: "https://thewestminsterstandard.org/westminster-shorter-catechism/",
      },
    ],
  },
  {
    title: "Referências cruzadas e conteúdo curado",
    items: [
      {
        name: "OpenBible.info — Cross References",
        what: "≈ 340 mil referências cruzadas baseadas no Treasury of Scripture Knowledge, ordenadas por votos de leitores.",
        license: "CC BY — OpenBible.info",
        url: "https://www.openbible.info/labs/cross-references/",
      },
      {
        name: "Theographic Bible Metadata",
        what: "Pessoas (3.068, com genealogia), lugares (1.296, com coordenadas) e eventos (501, datados), ligados a cada versículo; base dos mapas, da cronologia e do índice de pessoas e lugares.",
        license: "CC BY-SA 4.0 — Robert Rouse (os arquivos derivados em public/data/meta seguem a mesma licença)",
        url: "https://github.com/robertrouse/theographic-bible-metadata",
      },
      {
        name: "OpenBible.info — Bible Geocoding",
        what: "Identificação e coordenadas dos lugares bíblicos (incorporadas ao Theographic).",
        license: "CC BY",
        url: "https://www.openbible.info/geo/",
      },
      {
        name: "Dicionário Bíblico de Easton (1897)",
        what: "Verbetes de pessoas e lugares.",
        license: "Domínio público",
        url: "https://en.wikisource.org/wiki/Easton%27s_Bible_Dictionary_(1897)",
      },
      {
        name: "Mapas",
        what: "Leaflet com camadas do OpenStreetMap.",
        license: "Leaflet (BSD-2); dados do mapa © colaboradores do OpenStreetMap (ODbL)",
        url: "https://www.openstreetmap.org/copyright",
      },
      {
        name: "Cronologia",
        what: "Anos dos eventos e capítulos pela cronologia de James Ussher (Annales Veteris Testamenti, 1650), conforme o Theographic; eras definidas para este app.",
        license: "Domínio público (Ussher) / CC BY-SA 4.0 (dados)",
        url: "/linha-do-tempo",
      },
      {
        name: "Contexto histórico dos 66 livros e episódios",
        what: "Texto original escrito para este app, em perspectiva histórico-gramatical e reformada, com as obras de referência citadas em cada livro (Young, Kitchen, Carson & Moo, Guthrie, Bruce, Josefo, Eusébio, Irineu, ANET etc.).",
        license: "Conteúdo do projeto",
        url: "/livros",
      },
    ],
  },
];

export default function Fontes() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Fontes e licenças</h1>
      <p className="mt-1 text-muted">
        Todo o conteúdo usa textos de domínio público ou com licenças abertas. Nenhuma API paga é necessária. Agradecemos a Tyndale House,
        STEPBible, OpenScriptures, eBible.org, OpenBible.info, a Free Use Bible API (HelloAO) e o projeto Creeds.json.
      </p>
      {GROUPS.map((g) => (
        <section key={g.title} id={g.title.startsWith("Traduções com direitos") ? "direitos" : undefined} className="mt-8 scroll-mt-20">
          <h2 className="mb-3 font-serif text-xl font-semibold">{g.title}</h2>
          <ul className="space-y-3">
            {g.items.map((s) => (
              <li key={s.name} id={s.id} className="scroll-mt-20 rounded-lg border border-line bg-panel p-3">
                <div className="font-semibold">
                  <a href={s.url} className="hover:text-accent" target={s.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                    {s.name}
                  </a>
                </div>
                <p className="text-sm">{s.what}</p>
                <p className="mt-1 text-xs text-accent">Licença: {s.license}</p>
                {s.note && <p className="text-xs text-muted">{s.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
