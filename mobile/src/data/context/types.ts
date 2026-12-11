export type BookContext = {
  autor: string;
  data: string;
  destinatarios: string;
  cenario: string;
  contexto: string;
  proposito: string;
  lugares: string[];
  cristo: string; // leitura histórico-redentiva / reformada
  fontes: string[];
};

export type Episode = {
  book: string; // id do livro
  from: number; // capítulo inicial
  to: number; // capítulo final
  title: string;
  data: string;
  texto: string;
  lugares?: string[];
};

// Abreviações das obras de referência mais citadas
export const REF = {
  young: "E. J. Young, An Introduction to the Old Testament (Eerdmans, 1949; ed. rev. 1964)",
  dillard: "R. B. Dillard & T. Longman III, An Introduction to the Old Testament (Zondervan, 1994; 2ª ed. 2006)",
  archer: "G. L. Archer, A Survey of Old Testament Introduction (Moody, ed. rev. 1994)",
  kitchen: "K. A. Kitchen, On the Reliability of the Old Testament (Eerdmans, 2003)",
  bright: "J. Bright, História de Israel (Paulus; orig. A History of Israel, 4ª ed. 2000)",
  anet: "J. B. Pritchard (org.), Ancient Near Eastern Texts Relating to the Old Testament (Princeton, 3ª ed. 1969)",
  josefo: "Flávio Josefo, Antiguidades Judaicas (séc. I)",
  bb: "Talmude Babilônico, Baba Bathra 14b–15a (tradições sobre a autoria dos livros)",
  vos: "G. Vos, Teologia Bíblica (orig. Biblical Theology, 1948)",
  robertson: "O. P. Robertson, O Cristo dos Pactos (orig. The Christ of the Covenants, 1980)",
  calvino: "J. Calvino, “Argumento” introdutório de seus comentários (Calvin Translation Society, 1844–1856)",
  carson: "D. A. Carson & D. J. Moo, Introdução ao Novo Testamento (Vida Nova; orig. 2ª ed. 2005)",
  guthrie: "D. Guthrie, New Testament Introduction (IVP, 4ª ed. 1990)",
  eusebio: "Eusébio de Cesareia, História Eclesiástica (c. 325)",
  irineu: "Irineu de Lyon, Contra as Heresias III.1.1 (c. 180)",
  bruce: "F. F. Bruce, Paulo, o apóstolo da graça (orig. Paul: Apostle of the Heart Set Free, 1977)",
  ridderbos: "H. Ridderbos, A Teologia do Apóstolo Paulo (orig. 1966)",
};
