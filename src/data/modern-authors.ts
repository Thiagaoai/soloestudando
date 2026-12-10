// Autores reformados modernos (obras protegidas por direitos autorais).
// NÃO reproduzimos seus textos: apenas referências bibliográficas e links para os recursos gratuitos oficiais.
import type { Book } from "@/lib/books";

export type ModernWork = { title: string; ref: string; books?: string[]; topics?: string[] };
export type ModernAuthor = {
  id: string;
  name: string;
  life: string;
  about: string;
  site?: { name: string; url: string };
  passageLink?: (b: Book, ch: number) => string; // recursos gratuitos por passagem
  works: ModernWork[];
};

const google = (site: string) => (b: Book, ch: number) => `https://www.google.com/search?q=${encodeURIComponent(`site:${site} "${b.en} ${ch}"`)}`;
const ALL_NT = ["Mat","Mrk","Luk","Jhn","Act","Rom","1Co","2Co","Gal","Eph","Php","Col","1Th","2Th","1Ti","2Ti","Tit","Phm","Heb","Jas","1Pe","2Pe","1Jn","2Jn","3Jn","Jud","Rev"];

const LOGOS = "https://www.logos.com";
export const MODERN_AUTHORS: ModernAuthor[] = [
  {
    id: "turretin", name: "Francis Turretin", life: "1623–1687",
    about: "Teólogo reformado de Genebra. O original latino (Institutio Theologiae Elencticae, 1679–1685) é de domínio público; a tradução inglesa (G. M. Giger, ed. J. T. Dennison) é protegida. Só referência e link — nenhum texto no app.",
    site: { name: "Institutes of Elenctic Theology na loja do Logos", url: `${LOGOS}/product/30296/institutes-of-elenctic-theology` },
    works: [{ title: "Institutes of Elenctic Theology (3 vols.)", ref: "P&R, 1992–1997; trad. G. M. Giger, ed. J. T. Dennison Jr.", topics: ["teologia sistemática", "escolástica reformada"] }],
  },
  {
    id: "brakel", name: "Wilhelmus à Brakel", life: "1635–1711",
    about: "Pastor da Segunda Reforma Holandesa. Original holandês (Redelijke Godsdienst, 1700) em domínio público; tradução inglesa de B. Elshout protegida. Só referência e link.",
    site: { name: "The Christian's Reasonable Service na loja do Logos", url: `${LOGOS}/product/26936/the-christians-reasonable-service` },
    works: [{ title: "The Christian's Reasonable Service (4 vols.)", ref: "Reformation Heritage Books, 1992–1995; trad. Bartel Elshout", topics: ["teologia sistemática", "piedade reformada"] }],
  },
  {
    id: "bavinck-rd", name: "Herman Bavinck (Dogmática Reformada)", life: "1854–1921",
    about: "Original holandês (Gereformeerde Dogmatiek, 1895–1901) em domínio público; as edições inglesa (J. Bolt) e portuguesa (Cultura Cristã) são protegidas. Só referência e link.",
    site: { name: "Dogmática Reformada (português) na loja do Logos", url: `${LOGOS}/product/166194/dogmatica-reformada` },
    works: [
      { title: "Dogmática Reformada (4 vols.)", ref: "Cultura Cristã, 2012", topics: ["teologia sistemática"] },
      { title: "Reformed Dogmatics (4 vols.)", ref: "Baker Academic, 2003–2008; ed. John Bolt, trad. John Vriend — " + `${LOGOS}/product/5309/reformed-dogmatics`, topics: ["teologia sistemática"] },
    ],
  },
  {
    id: "sproul", name: "R. C. Sproul", life: "1939–2017", about: "Teólogo presbiteriano, fundador do Ministério Ligonier.",
    site: { name: "Ligonier Ministries (artigos, devocionais e séries)", url: "https://learn.ligonier.org/" },
    passageLink: (b, ch) => `https://learn.ligonier.org/scripture/${b.en.toLowerCase().replace(/ /g, "-")}-${ch}`,
    works: [
      { title: "The Holiness of God", ref: "Tyndale, 1985 (ed. em português: A Santidade de Deus, Cultura Cristã)", topics: ["Deus", "santidade"] },
      { title: "Chosen by God", ref: "Tyndale, 1986 (Eleitos de Deus, Cultura Cristã)", topics: ["eleição", "predestinação"] },
      { title: "Romans (St. Andrew's Expositional Commentary)", ref: "Crossway, 2009", books: ["Rom"] },
      { title: "John (St. Andrew's Expositional Commentary)", ref: "Reformation Trust, 2009", books: ["Jhn"] },
      { title: "Acts (St. Andrew's Expositional Commentary)", ref: "Crossway, 2010", books: ["Act"] },
      { title: "Truths We Confess: A Systematic Exposition of the Westminster Confession of Faith", ref: "Reformation Trust, 2019 (ed. rev.)", topics: ["Confissão de Westminster"] },
    ],
  },
  {
    id: "piper", name: "John Piper", life: "1946–", about: "Pastor batista reformado, fundador do Desiring God.",
    site: { name: "Desiring God (sermões, artigos e livros gratuitos)", url: "https://www.desiringgod.org/" },
    passageLink: google("desiringgod.org"),
    works: [
      { title: "Desiring God", ref: "Multnomah, 1986 (Em Busca de Deus, Shedd)", topics: ["hedonismo cristão", "glória de Deus"] },
      { title: "The Justification of God: An Exegetical and Theological Study of Romans 9:1-23", ref: "Baker, 1983; 2ª ed. 1993", books: ["Rom"] },
      { title: "Future Grace", ref: "Multnomah, 1995", topics: ["santificação", "fé"] },
      { title: "The Future of Justification: A Response to N. T. Wright", ref: "Crossway, 2007", topics: ["justificação"] },
    ],
  },
  {
    id: "macarthur", name: "John MacArthur", life: "1939–2025", about: "Pastor da Grace Community Church (Califórnia), fundador do Grace to You.",
    site: { name: "Grace to You (sermões e transcrições gratuitas)", url: "https://www.gty.org/" },
    passageLink: google("gty.org"),
    works: [
      { title: "The MacArthur New Testament Commentary", ref: "Moody, 1983–2015 (todos os livros do NT)", books: ALL_NT },
      { title: "The Gospel According to Jesus", ref: "Zondervan, 1988; ed. rev. 2008", topics: ["evangelho", "senhorio de Cristo"] },
      { title: "Biblical Doctrine: A Systematic Summary of Bible Truth (com R. Mayhue)", ref: "Crossway, 2017", topics: ["teologia sistemática"] },
    ],
  },
  {
    id: "packer", name: "J. I. Packer", life: "1926–2020", about: "Teólogo anglicano reformado, estudioso dos puritanos.",
    works: [
      { title: "Knowing God", ref: "Hodder & Stoughton, 1973 (O Conhecimento de Deus, Mundo Cristão)", topics: ["Deus", "atributos"] },
      { title: "Evangelism and the Sovereignty of God", ref: "IVP, 1961", topics: ["evangelização", "soberania"] },
      { title: "A Quest for Godliness: The Puritan Vision of the Christian Life", ref: "Crossway, 1990", topics: ["puritanos"] },
      { title: "Concise Theology", ref: "Tyndale, 1993", topics: ["teologia sistemática"] },
      { title: "Introductory Essay to John Owen's The Death of Death", ref: "Banner of Truth, 1959", topics: ["expiação definida"] },
    ],
  },
  {
    id: "lloydjones", name: "D. Martyn Lloyd-Jones", life: "1899–1981", about: "Pregador galês da Westminster Chapel (Londres).",
    site: { name: "MLJ Trust (sermões em áudio gratuitos)", url: "https://www.mljtrust.org/" },
    works: [
      { title: "Romans (exposição em 14 volumes)", ref: "Banner of Truth, 1970–2003", books: ["Rom"] },
      { title: "Ephesians (exposição em 8 volumes)", ref: "Banner of Truth / Baker, 1972–1982", books: ["Eph"] },
      { title: "Studies in the Sermon on the Mount", ref: "IVP, 1959–1960", books: ["Mat"] },
      { title: "Spiritual Depression", ref: "Pickering & Inglis, 1965", topics: ["vida cristã"] },
      { title: "Preaching and Preachers", ref: "Hodder & Stoughton, 1971", topics: ["pregação"] },
    ],
  },
  {
    id: "beeke", name: "Joel R. Beeke", life: "1952–", about: "Teólogo reformado (Heritage Reformed), presidente do Puritan Reformed Theological Seminary.",
    site: { name: "Heritage Books / PRTS (recursos)", url: "https://prts.edu/" },
    works: [
      { title: "A Puritan Theology: Doctrine for Life (com Mark Jones)", ref: "Reformation Heritage Books, 2012", topics: ["puritanos", "teologia sistemática"] },
      { title: "Reformed Systematic Theology (com Paul M. Smalley), 4 vols.", ref: "Crossway, 2019–2024", topics: ["teologia sistemática"] },
      { title: "Meet the Puritans (com Randall J. Pederson)", ref: "Reformation Heritage Books, 2006", topics: ["puritanos", "biografias"] },
      { title: "Living for God's Glory: An Introduction to Calvinism", ref: "Reformation Trust, 2008", topics: ["calvinismo"] },
    ],
  },
  {
    id: "murray", name: "John Murray", life: "1898–1975", about: "Professor de Teologia Sistemática no Westminster Theological Seminary.",
    works: [
      { title: "Redemption Accomplished and Applied", ref: "Eerdmans, 1955", topics: ["redenção", "ordo salutis"] },
      { title: "The Epistle to the Romans (NICNT)", ref: "Eerdmans, 1959–1965", books: ["Rom"] },
      { title: "Principles of Conduct", ref: "Eerdmans, 1957", topics: ["ética"] },
    ],
  },
  {
    id: "ferguson", name: "Sinclair B. Ferguson", life: "1948–", about: "Teólogo escocês, professor do Reformed Theological Seminary.",
    works: [
      { title: "The Holy Spirit (Contours of Christian Theology)", ref: "IVP, 1996", topics: ["Espírito Santo"] },
      { title: "The Whole Christ", ref: "Crossway, 2016", topics: ["lei e evangelho", "segurança"] },
      { title: "The Christian Life: A Doctrinal Introduction", ref: "Banner of Truth, 1981", topics: ["vida cristã"] },
    ],
  },
  {
    id: "horton", name: "Michael Horton", life: "1964–", about: "Professor do Westminster Seminary California.",
    works: [
      { title: "The Christian Faith: A Systematic Theology for Pilgrims on the Way", ref: "Zondervan, 2011", topics: ["teologia sistemática"] },
      { title: "Introducing Covenant Theology", ref: "Baker, 2006", topics: ["teologia do pacto"] },
    ],
  },
  {
    id: "robertson", name: "O. Palmer Robertson", life: "1937–", about: "Teólogo presbiteriano, especialista em teologia do pacto.",
    works: [{ title: "The Christ of the Covenants", ref: "P&R, 1980 (O Cristo dos Pactos, Cultura Cristã)", topics: ["teologia do pacto"] }],
  },
  {
    id: "frame", name: "John M. Frame", life: "1939–", about: "Teólogo reformado (Westminster, RTS).",
    site: { name: "Frame-Poythress.org (artigos gratuitos)", url: "https://frame-poythress.org/" },
    works: [
      { title: "Systematic Theology: An Introduction to Christian Belief", ref: "P&R, 2013", topics: ["teologia sistemática"] },
      { title: "The Doctrine of God", ref: "P&R, 2002", topics: ["Deus"] },
    ],
  },
  {
    id: "schreiner", name: "Thomas R. Schreiner", life: "1954–", about: "Professor de NT no Southern Baptist Theological Seminary.",
    works: [
      { title: "Romans (BECNT)", ref: "Baker, 1998; 2ª ed. 2018", books: ["Rom"] },
      { title: "Galatians (ZECNT)", ref: "Zondervan, 2010", books: ["Gal"] },
      { title: "Faith Alone: The Doctrine of Justification", ref: "Zondervan, 2015", topics: ["justificação"] },
    ],
  },
  {
    id: "carson", name: "D. A. Carson", life: "1946–", about: "Professor emérito da Trinity Evangelical Divinity School; cofundador do The Gospel Coalition.",
    site: { name: "The Gospel Coalition (artigos e comentários gratuitos)", url: "https://www.thegospelcoalition.org/" },
    passageLink: google("thegospelcoalition.org"),
    works: [
      { title: "The Gospel According to John (Pillar)", ref: "Eerdmans, 1991", books: ["Jhn"] },
      { title: "Divine Sovereignty and Human Responsibility", ref: "John Knox / Baker, 1981", topics: ["soberania"] },
      { title: "An Introduction to the New Testament (com D. J. Moo)", ref: "Zondervan, 2ª ed. 2005", books: ALL_NT },
    ],
  },
  {
    id: "vos", name: "Geerhardus Vos", life: "1862–1949", about: "Pai da teologia bíblica reformada (Princeton).",
    works: [
      { title: "Biblical Theology: Old and New Testaments", ref: "Eerdmans, 1948", topics: ["teologia bíblica"] },
      { title: "Reformed Dogmatics (trad. 2012–2016)", ref: "Lexham, 5 vols.", topics: ["teologia sistemática"] },
    ],
  },
  {
    id: "bavinck-rd", name: "Herman Bavinck — Reformed Dogmatics (tradução inglesa)", life: "1854–1921", about: "O original holandês é de domínio público; a tradução inglesa de 2003–2008 é protegida.",
    works: [{ title: "Reformed Dogmatics, 4 vols. (ed. John Bolt, trad. John Vriend)", ref: "Baker Academic, 2003–2008 (Dogmática Reformada, Cultura Cristã)", topics: ["teologia sistemática"] }],
  },
];

export function modernFor(bookId: string) {
  return MODERN_AUTHORS.map((a) => ({ a, works: a.works.filter((w) => w.books?.includes(bookId)) })).filter((x) => x.works.length || x.a.passageLink);
}
