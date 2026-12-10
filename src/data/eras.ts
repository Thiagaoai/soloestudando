// Eras da história bíblica na cronologia de James Ussher (Annales Veteris Testamenti, 1650),
// a mesma usada pelos anos do Theographic. Outras cronologias diferem (p.ex. êxodo c. 1446 a.C.; reis por E. Thiele).
export type Era = { id: string; nome: string; de: number; ate: number; cor: string; resumo: string };
export const ERAS: Era[] = [
  { id: "origens", nome: "Origens", de: -4004, ate: -1922, cor: "#8b6f47", resumo: "Criação, queda, dilúvio, Babel (Gn 1–11)." },
  { id: "patriarcas", nome: "Patriarcas", de: -1921, ate: -1707, cor: "#a67c2d", resumo: "Abraão, Isaque, Jacó e José (Gn 12–50)." },
  { id: "egito", nome: "Egito e Êxodo", de: -1706, ate: -1452, cor: "#b5651d", resumo: "Escravidão, êxodo, Sinai e deserto (Êx–Dt)." },
  { id: "juizes", nome: "Conquista e Juízes", de: -1451, ate: -1096, cor: "#7a8b47", resumo: "Josué, juízes, Rute (Js–Rt)." },
  { id: "reino", nome: "Reino unido", de: -1095, ate: -976, cor: "#2e6f7a", resumo: "Samuel, Saul, Davi, Salomão." },
  { id: "dividido", nome: "Reino dividido", de: -975, ate: -589, cor: "#3d5a99", resumo: "Israel e Judá; profetas pré-exílicos; queda de Samaria." },
  { id: "exilio", nome: "Exílio", de: -588, ate: -537, cor: "#6b4c9a", resumo: "Babilônia; Daniel e Ezequiel." },
  { id: "posexilio", nome: "Pós-exílio", de: -536, ate: -400, cor: "#8e4585", resumo: "Retorno, templo, Esdras, Neemias, Ester, Malaquias." },
  { id: "intertestamentario", nome: "Período intertestamentário", de: -399, ate: -5, cor: "#7a7a7a", resumo: "Pérsia, Grécia, macabeus, Roma." },
  { id: "cristo", nome: "Vida de Cristo", de: -4, ate: 33, cor: "#7a2e1f", resumo: "Nascimento, ministério, morte e ressurreição (Evangelhos)." },
  { id: "igreja", nome: "Igreja apostólica", de: 34, ate: 100, cor: "#a8432f", resumo: "Atos, epístolas, Apocalipse." },
];
export const eraOf = (y: number) => ERAS.find((e) => y >= e.de && y <= e.ate) || (y < -4004 ? ERAS[0] : ERAS[ERAS.length - 1]);
