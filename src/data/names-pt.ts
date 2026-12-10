// Formas portuguesas (tradição Almeida) dos nomes próprios mais frequentes. Os demais aparecem na forma da KJV.
// Cada forma abaixo foi conferida no texto da Bíblia Livre/Almeida (scripts/check-names-pt.py); nomes sem forma
// conhecida ficam em inglês, como vêm do Theographic.
const NAMES: Record<string, string> = {
  // lugares
  Jerusalem: "Jerusalém", Egypt: "Egito", Babylon: "Babilônia", Bethlehem: "Belém", Galilee: "Galileia", Jordan: "Jordão",
  Judah: "Judá", Judea: "Judeia", Judaea: "Judeia", Nazareth: "Nazaré", Capernaum: "Cafarnaum", Damascus: "Damasco", Rome: "Roma",
  Antioch: "Antioquia", Ephesus: "Éfeso", Corinth: "Corinto", Athens: "Atenas", Nineveh: "Nínive", Assyria: "Assíria",
  Moab: "Moabe", Gilead: "Gileade", Bethel: "Betel", Hebron: "Hebrom", Shechem: "Siquém", Sichem: "Siquém", Jericho: "Jericó",
  Horeb: "Horebe", Zion: "Sião", Sion: "Sião", Lebanon: "Líbano", Tyre: "Tiro", Tyrus: "Tiro", Zidon: "Sidom", Sidon: "Sidom",
  Beersheba: "Berseba", Moriah: "Moriá", Canaan: "Canaã", Haran: "Harã", Charran: "Harã", Philistia: "Filístia", Ammon: "Amom",
  Persia: "Pérsia", Media: "Média", Greece: "Grécia", Macedonia: "Macedônia", Philippi: "Filipos", Thessalonica: "Tessalônica",
  Crete: "Creta", Cyprus: "Chipre", Tarsus: "Tarso", Joppa: "Jope", Caesarea: "Cesareia", Bethany: "Betânia", Gethsemane: "Getsêmani",
  Golgotha: "Gólgota", Calvary: "Caveira", "Mount of Olives": "Monte das Oliveiras", "Red Sea": "Mar Vermelho", "Salt Sea": "Mar Salgado (Morto)",
  "Sea of Galilee": "Mar da Galileia", Euphrates: "Eufrates", Tigris: "Tigre", Hiddekel: "Tigre", Carmel: "Carmelo", Gibeah: "Gibeá",
  Shiloh: "Siló", Ramah: "Ramá", Mizpah: "Mispá", Megiddo: "Megido", Arabia: "Arábia", Ethiopia: "Etiópia", Syria: "Síria",
  Mesopotamia: "Mesopotâmia", Chaldea: "Caldeia", Ur: "Ur", Sodom: "Sodoma", Gomorrah: "Gomorra", Goshen: "Gósen", Midian: "Midiã",
  Kadesh: "Cades", "Kadesh-barnea": "Cades-Barneia", Nebo: "Nebo", Gerizim: "Gerizim", Ebal: "Ebal", Samaria: "Samaria",
  Lystra: "Listra", Derbe: "Derbe", Iconium: "Icônio", Galatia: "Galácia", Asia: "Ásia", Colossae: "Colossos", Laodicea: "Laodiceia",
  Smyrna: "Esmirna", Pergamos: "Pérgamo", Thyatira: "Tiatira", Sardis: "Sardes", Philadelphia: "Filadélfia", Patmos: "Patmos",
  Troas: "Trôade", Miletus: "Mileto", Berea: "Bereia", Malta: "Malta", Melita: "Malta", Italy: "Itália", Spain: "Espanha",
  Cana: "Caná", Nain: "Naim", Emmaus: "Emaús", Bethsaida: "Betsaida", Chorazin: "Corazim", Sychar: "Sicar", Siloam: "Siloé",
  Kidron: "Cedrom", Cedron: "Cedrom", Gaza: "Gaza", Ekron: "Ecrom", Gath: "Gate", Ashdod: "Asdode", Ashkelon: "Ascalom",
  Lachish: "Laquis", Gibeon: "Gibeom", Bethshemesh: "Bete-Semes", Engedi: "En-Gedi", Anathoth: "Anatote", Tekoa: "Tecoa",
  Shushan: "Susã", Elam: "Elão", Edom: "Edom", Seir: "Seir", Sinai: "Sinai", Eden: "Éden", Nod: "Node", Ararat: "Ararate",
  Shinar: "Sinar", Pisgah: "Pisga", Gilgal: "Gilgal", Dan: "Dã", Hazor: "Hazor", Jezreel: "Jezreel", Tabor: "Tabor",
  // pessoas
  God: "Deus", "Jesus Christ": "Jesus Cristo", "Holy Spirit": "Espírito Santo", Jesus: "Jesus", Abraham: "Abraão", Abram: "Abrão", Moses: "Moisés", David: "Davi",
  Solomon: "Salomão", Isaac: "Isaque", Jacob: "Jacó", Joseph: "José", Peter: "Pedro", Simon: "Simão", Paul: "Paulo", Saul: "Saul",
  John: "João", James: "Tiago", Mary: "Maria", Elijah: "Elias", Elias: "Elias", Elisha: "Eliseu", Isaiah: "Isaías", Esaias: "Isaías",
  Jeremiah: "Jeremias", Ezekiel: "Ezequiel", Daniel: "Daniel", Samuel: "Samuel", Aaron: "Arão", Noah: "Noé", Adam: "Adão", Eve: "Eva",
  Sarah: "Sara", Sarai: "Sarai", Rebekah: "Rebeca", Rachel: "Raquel", Leah: "Lia", Benjamin: "Benjamim", Joshua: "Josué",
  Gideon: "Gideão", Samson: "Sansão", Ruth: "Rute", Boaz: "Boaz", Hezekiah: "Ezequias", Josiah: "Josias",
  Nebuchadnezzar: "Nabucodonosor", Cyrus: "Ciro", Ezra: "Esdras", Nehemiah: "Neemias", Esther: "Ester", Job: "Jó", Jonah: "Jonas",
  Herod: "Herodes", Pilate: "Pilatos", Matthew: "Mateus", Mark: "Marcos", Luke: "Lucas", Timothy: "Timóteo", Titus: "Tito",
  Barnabas: "Barnabé", Stephen: "Estêvão", Philip: "Filipe", Andrew: "André", Thomas: "Tomé", Lazarus: "Lázaro", Martha: "Marta",
  Nicodemus: "Nicodemos", Cain: "Caim", Seth: "Sete", Enoch: "Enoque", Methuselah: "Matusalém", Lot: "Ló", Ishmael: "Ismael",
  Esau: "Esaú", Laban: "Labão", Pharaoh: "Faraó", Miriam: "Miriã", Caleb: "Calebe", Deborah: "Débora", Hannah: "Ana",
  Jonathan: "Jônatas", Absalom: "Absalão", Bathsheba: "Bate-Seba", Nathan: "Natã", Ahab: "Acabe", Elisabeth: "Isabel",
  Zechariah: "Zacarias", Zacharias: "Zacarias", Rehoboam: "Roboão", Jeroboam: "Jeroboão", Manasseh: "Manassés", Ephraim: "Efraim",
  Reuben: "Rúben", Simeon: "Simeão", Levi: "Levi", Zebulun: "Zebulom", Issachar: "Issacar", Naphtali: "Naftali", Asher: "Aser",
  Gad: "Gade", Hosea: "Oseias", Amos: "Amós", Micah: "Miqueias", Habakkuk: "Habacuque", Zephaniah: "Sofonias", Haggai: "Ageu",
  Malachi: "Malaquias", Obadiah: "Obadias", Nahum: "Naum", Joel: "Joel", Uzziah: "Uzias", Ahaz: "Acaz", Jehoshaphat: "Josafá",
  Jehu: "Jeú", Omri: "Onri", Asa: "Asa", Joash: "Joás", Zerubbabel: "Zorobabel", Mordecai: "Mordecai", Haman: "Hamã",
  Ahasuerus: "Assuero", Darius: "Dario", Artaxerxes: "Artaxerxes", Belshazzar: "Belsazar", Shadrach: "Sadraque", Meshach: "Mesaque",
  Abednego: "Abede-Nego", Judas: "Judas", Caiaphas: "Caifás", Annas: "Anás", Zacchaeus: "Zaqueu", Bartimaeus: "Bartimeu",
  Silas: "Silas", Apollos: "Apolo", Priscilla: "Priscila", Aquila: "Áquila", Lydia: "Lídia", Onesimus: "Onésimo", Philemon: "Filemom",
  Gamaliel: "Gamaliel", Agrippa: "Agripa", Festus: "Festo", Felix: "Félix", Cornelius: "Cornélio", Ananias: "Ananias", Sapphira: "Safira",
  Melchizedek: "Melquisedeque", Melchisedec: "Melquisedeque", Balaam: "Balaão", Balak: "Balaque", Rahab: "Raabe", Achan: "Acã",
  Eli: "Eli", Jesse: "Jessé", Goliath: "Golias", Uriah: "Urias", Joab: "Joabe", Abner: "Abner", Michal: "Mical", Abigail: "Abigail",
  Tamar: "Tamar", Dinah: "Diná", Judah_: "Judá", Terah: "Terá", Nahor: "Naor", Hagar: "Agar", Keturah: "Quetura",
};

// Qualificadores do Theographic ("Abimelech (King of Gerar)"): só padrões fixos; o resto fica como está.
const QUAL: [RegExp, string][] = [
  [/^son of (.+)$/i, "filho de $1"],
  [/^daughter of (.+)$/i, "filha de $1"],
  [/^wife of (.+)$/i, "esposa de $1"],
  [/^father of (.+)$/i, "pai de $1"],
  [/^brother of (.+)$/i, "irmão de $1"],
  [/^sister of (.+)$/i, "irmã de $1"],
  [/^king of (.+)$/i, "rei de $1"],
  [/^tribe of (.+)$/i, "tribo de $1"],
  [/^family of (.+)$/i, "família de $1"],
  [/^line of (.+)$/i, "linhagem de $1"],
  [/^descendant of (.+)$/i, "descendente de $1"],
  [/^antediluvian patriarch$/i, "patriarca antediluviano"],
  [/^patriarch$/i, "patriarca"],
];

export function ptName(en: string): string {
  if (NAMES[en]) return NAMES[en];
  const m = en.match(/^(.+?)\s*\((.+)\)$/);
  if (m) {
    const base = NAMES[m[1]] || m[1];
    let q = m[2];
    for (const [re, rep] of QUAL) {
      if (re.test(q)) {
        q = q.replace(re, rep).replace(/de ([A-Z][\w-]*)/, (_s, n) => `de ${NAMES[n] || n}`);
        break;
      }
    }
    return `${base} (${q})`;
  }
  return en;
}

/** true quando o nome tem forma portuguesa conhecida (senão aparece na forma inglesa da fonte). */
export function hasPtName(en: string) {
  return !!NAMES[en] || !!NAMES[en.replace(/\s*\(.*\)$/, "")];
}

// tipos e subtipos de lugar do Theographic (somente os que aparecem nos dados)
const PLACE_TYPE: Record<string, string> = {
  City: "Cidade", Region: "Região", Landmark: "Marco geográfico", Mountain: "Monte", Water: "Águas", Valley: "Vale", Island: "Ilha",
  Path: "Caminho", River: "Rio", Gate: "Porta", Country: "País", Spring: "Fonte", Tower: "Torre", Garden: "Jardim", Cave: "Caverna", Well: "Poço",
};
export function ptPlaceType(t?: string) {
  if (!t) return "";
  return PLACE_TYPE[t] || t;
}
