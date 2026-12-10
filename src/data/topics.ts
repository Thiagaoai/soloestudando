// Temas da teologia sistemática reformada, com passagens-chave e referências confessionais.
// Referências: "Rom.8.28-30" (código do livro do app). Confissões: [id do documento, seção].
export type Topic = {
  id: string;
  grupo: string;
  titulo: string;
  resumo: string;
  passagens: { ref: string; nota: string }[];
  confissoes: [string, string][];
  leitura?: string[]; // obras da biblioteca (ids)
};

export const TOPICS: Topic[] = [
  // ---------------------------------------------------------------- Doutrinas da graça
  {
    id: "depravacao-total", grupo: "Doutrinas da graça (TULIP)", titulo: "Depravação total (incapacidade)",
    resumo: "Pela queda, todo o ser humano está morto em delitos e pecados: o pecado corrompeu todas as faculdades, de modo que ninguém, por si mesmo, quer ou pode voltar-se para Deus. Não significa que cada pessoa seja tão má quanto poderia ser, mas que nenhuma parte está intacta e que a incapacidade é moral e total.",
    passagens: [
      { ref: "Gen.6.5", nota: "Todo desígnio do coração é só mau continuamente." },
      { ref: "Jer.17.9", nota: "O coração é enganoso e desesperadamente corrupto." },
      { ref: "Rom.3.10-18", nota: "Não há justo, nem um sequer." },
      { ref: "Eph.2.1-3", nota: "Mortos em delitos e pecados; filhos da ira por natureza." },
      { ref: "Jhn.6.44", nota: "Ninguém pode vir a mim se o Pai não o trouxer." },
      { ref: "Rom.8.7-8", nota: "A mente carnal não se sujeita nem pode sujeitar-se à lei de Deus." },
      { ref: "1Co.2.14", nota: "O homem natural não aceita as coisas do Espírito." },
    ],
    confissoes: [["cfw", "6.2"], ["cfw", "6.4"], ["cfw", "9.3"], ["bcw", "18"], ["ch", "8"], ["cd", "3&4.A1"]],
    leitura: ["vontade-cativa", "liberdade-vontade"],
  },
  {
    id: "eleicao-incondicional", grupo: "Doutrinas da graça (TULIP)", titulo: "Eleição incondicional",
    resumo: "Antes da fundação do mundo, Deus escolheu em Cristo um povo para a salvação, não por fé ou obras previstas, mas segundo o beneplácito da sua vontade, para louvor da glória da sua graça. A eleição é a fonte de todo bem salvífico.",
    passagens: [
      { ref: "Eph.1.3-6", nota: "Escolhidos nele antes da fundação do mundo." },
      { ref: "Rom.8.28-30", nota: "A corrente de ouro: conheceu, predestinou, chamou, justificou, glorificou." },
      { ref: "Rom.9.10-16", nota: "Não depende de quem quer ou de quem corre, mas de Deus que tem misericórdia." },
      { ref: "Jhn.6.37", nota: "Tudo o que o Pai me dá virá a mim." },
      { ref: "Act.13.48", nota: "Creram todos os que haviam sido destinados para a vida eterna." },
      { ref: "2Ti.1.9", nota: "Graça dada em Cristo antes dos tempos eternos." },
    ],
    confissoes: [["cfw", "3.5"], ["cfw", "3.6"], ["cd", "1.A7"], ["cb", "16"], ["bcw", "20"], ["cfb", "3.5"]],
    leitura: ["soberania-de-deus", "institutas"],
  },
  {
    id: "expiacao-definida", grupo: "Doutrinas da graça (TULIP)", titulo: "Expiação definida (limitada)",
    resumo: "Cristo morreu com o propósito de salvar efetivamente os eleitos: sua morte não apenas tornou a salvação possível, mas a garantiu para aqueles por quem ele intercede. A suficiência do sacrifício é infinita; sua intenção e eficácia são particulares.",
    passagens: [
      { ref: "Jhn.10.11-15", nota: "O bom pastor dá a vida pelas ovelhas." },
      { ref: "Jhn.17.9", nota: "Não rogo pelo mundo, mas por aqueles que me deste." },
      { ref: "Eph.5.25", nota: "Cristo amou a igreja e a si mesmo se entregou por ela." },
      { ref: "Mat.1.21", nota: "Ele salvará o seu povo dos pecados deles." },
      { ref: "Act.20.28", nota: "A igreja que ele comprou com o seu próprio sangue." },
      { ref: "Rev.5.9", nota: "Com o teu sangue compraste para Deus homens de toda tribo." },
    ],
    confissoes: [["cfw", "8.5"], ["cfw", "8.8"], ["cd", "2.A8"], ["cmw", "59"]],
    leitura: ["morte-da-morte"],
  },
  {
    id: "graca-irresistivel", grupo: "Doutrinas da graça (TULIP)", titulo: "Graça irresistível (chamado eficaz)",
    resumo: "O Espírito Santo, pela Palavra, chama eficazmente os eleitos: ilumina a mente, renova a vontade e os atrai livre e voluntariamente a Cristo. O novo nascimento precede e produz a fé.",
    passagens: [
      { ref: "Jhn.3.3-8", nota: "Necessário vos é nascer de novo; o vento sopra onde quer." },
      { ref: "Ezk.36.26-27", nota: "Darei um coração novo e porei o meu Espírito." },
      { ref: "Jhn.6.44-45", nota: "Todo aquele que ouviu o Pai vem a mim." },
      { ref: "Act.16.14", nota: "O Senhor abriu o coração de Lídia." },
      { ref: "Eph.2.4-5", nota: "Estando nós mortos, nos deu vida juntamente com Cristo." },
      { ref: "Jas.1.18", nota: "Segundo o seu querer, nos gerou pela palavra da verdade." },
    ],
    confissoes: [["cfw", "10.1"], ["cfw", "10.2"], ["bcw", "31"], ["cd", "3&4.A11"], ["cd", "3&4.A12"]],
    leitura: ["espirito-santo-kuyper"],
  },
  {
    id: "perseveranca", grupo: "Doutrinas da graça (TULIP)", titulo: "Perseverança dos santos",
    resumo: "Os que Deus aceitou no Amado e chamou eficazmente não podem cair total nem finalmente do estado de graça; perseverarão até o fim, não por força própria, mas pela imutabilidade da eleição, pela intercessão de Cristo e pela habitação do Espírito.",
    passagens: [
      { ref: "Jhn.10.27-29", nota: "Ninguém as arrebatará da minha mão." },
      { ref: "Php.1.6", nota: "Aquele que começou boa obra a completará." },
      { ref: "Rom.8.35-39", nota: "Nada nos separará do amor de Deus em Cristo." },
      { ref: "1Pe.1.3-5", nota: "Guardados pelo poder de Deus mediante a fé." },
      { ref: "Jud.1.24", nota: "Poderoso para vos guardar de tropeços." },
    ],
    confissoes: [["cfw", "17.1"], ["cfw", "17.2"], ["cd", "5.A8"], ["cfb", "17.1"], ["ch", "1"]],
    leitura: ["pecado-residente"],
  },
  // ---------------------------------------------------------------- Teologia do pacto
  {
    id: "pacto-obras", grupo: "Teologia do pacto", titulo: "O pacto das obras",
    resumo: "Deus fez com Adão, como cabeça federal da humanidade, um pacto em que a vida era prometida sob condição de obediência perfeita e pessoal, com a morte como penalidade da desobediência. Adão quebrou o pacto e toda a humanidade caiu nele.",
    passagens: [
      { ref: "Gen.2.16-17", nota: "No dia em que dela comeres, certamente morrerás." },
      { ref: "Hos.6.7", nota: "Como Adão, transgrediram a aliança." },
      { ref: "Rom.5.12-19", nota: "Por um só homem entrou o pecado; Adão como figura daquele que havia de vir." },
      { ref: "Gal.3.10-12", nota: "Maldito todo aquele que não permanece em todas as coisas da lei." },
    ],
    confissoes: [["cfw", "7.2"], ["cfw", "19.1"], ["bcw", "12"], ["cmw", "20"]],
  },
  {
    id: "pacto-graca", grupo: "Teologia do pacto", titulo: "O pacto da graça",
    resumo: "Depois da queda, Deus fez o pacto da graça, oferecendo gratuitamente vida e salvação por Jesus Cristo, exigindo fé nele e prometendo o Espírito para torná-los dispostos e capazes de crer. É um só pacto administrado de modos diferentes no AT (promessas, sacrifícios, circuncisão) e no NT (Palavra e sacramentos).",
    passagens: [
      { ref: "Gen.3.15", nota: "O protoevangelho." },
      { ref: "Gen.17.7", nota: "Serei o teu Deus e da tua descendência." },
      { ref: "Jer.31.31-34", nota: "A nova aliança." },
      { ref: "Gal.3.15-18", nota: "A promessa a Abraão e à sua descendência, que é Cristo." },
      { ref: "Heb.8.6-13", nota: "Mediador de superior aliança." },
      { ref: "Luk.22.20", nota: "Este cálice é a nova aliança no meu sangue." },
    ],
    confissoes: [["cfw", "7.3"], ["cfw", "7.5"], ["cfw", "7.6"], ["cmw", "31"], ["cfb", "7.3"]],
    leitura: ["institutas"],
  },
  {
    id: "pacto-redencao", grupo: "Teologia do pacto", titulo: "O pacto da redenção (pactum salutis)",
    resumo: "Na eternidade, o Pai deu ao Filho um povo e o Filho se comprometeu a redimi-lo, assumindo a natureza humana, cumprindo a lei e sofrendo a penalidade; o Espírito aplica essa redenção. É o fundamento eterno do pacto da graça.",
    passagens: [
      { ref: "Jhn.6.38-40", nota: "Desci do céu para fazer a vontade daquele que me enviou." },
      { ref: "Jhn.17.4-6", nota: "Os que me deste do mundo." },
      { ref: "Psa.110.1-4", nota: "Tu és sacerdote para sempre (juramento do Pai ao Filho)." },
      { ref: "Isa.53.10-12", nota: "Verá a sua posteridade." },
      { ref: "Eph.1.3-11", nota: "O propósito eterno em Cristo." },
    ],
    confissoes: [["cfw", "8.1"], ["cfb", "8.1"]],
  },
  // ---------------------------------------------------------------- Loci clássicos
  {
    id: "escritura", grupo: "Loci da teologia", titulo: "As Escrituras",
    resumo: "A Bíblia é a Palavra de Deus inspirada, inerrante, suficiente, clara e única regra infalível de fé e prática. Sua autoridade não depende da igreja, mas de Deus, seu autor; a plena persuasão vem do testemunho interno do Espírito.",
    passagens: [
      { ref: "2Ti.3.16-17", nota: "Toda Escritura é inspirada por Deus." },
      { ref: "2Pe.1.19-21", nota: "Homens movidos pelo Espírito Santo." },
      { ref: "Psa.19.7-11", nota: "A lei do Senhor é perfeita." },
      { ref: "Isa.8.20", nota: "À lei e ao testemunho." },
      { ref: "Jhn.10.35", nota: "A Escritura não pode falhar." },
    ],
    confissoes: [["cfw", "1.1"], ["cfw", "1.4"], ["cfw", "1.5"], ["cfw", "1.6"], ["bcw", "2"], ["cb", "7"], ["art39", "VI"]],
  },
  {
    id: "trindade", grupo: "Loci da teologia", titulo: "Deus e a Trindade",
    resumo: "Há um só Deus vivo e verdadeiro, infinito, eterno e imutável; nele há três pessoas — Pai, Filho e Espírito Santo — da mesma substância, iguais em poder e glória.",
    passagens: [
      { ref: "Deu.6.4", nota: "O Shemá: o SENHOR é um." },
      { ref: "Mat.28.19", nota: "Em nome (singular) do Pai, do Filho e do Espírito Santo." },
      { ref: "Jhn.1.1-3", nota: "O Verbo era Deus." },
      { ref: "2Co.13.14", nota: "Bênção trinitária." },
      { ref: "Exo.34.6-7", nota: "O nome do SENHOR." },
    ],
    confissoes: [["cfw", "2.1"], ["cfw", "2.3"], ["bcw", "4"], ["bcw", "6"], ["atan", "1"], ["niceno", "1"]],
  },
  {
    id: "providencia", grupo: "Loci da teologia", titulo: "Decretos e providência",
    resumo: "Deus ordenou desde a eternidade tudo o que acontece, sem ser autor do pecado nem violentar a vontade das criaturas; e governa todas as coisas por sua santíssima, sábia e poderosa providência.",
    passagens: [
      { ref: "Eph.1.11", nota: "Faz todas as coisas segundo o conselho da sua vontade." },
      { ref: "Gen.50.20", nota: "Vós intentastes o mal; Deus o tornou em bem." },
      { ref: "Mat.10.29-31", nota: "Nem um pardal cai sem o vosso Pai." },
      { ref: "Pro.16.33", nota: "A sorte se lança, mas do SENHOR procede a decisão." },
      { ref: "Act.4.27-28", nota: "O que a tua mão e o teu propósito predeterminaram." },
    ],
    confissoes: [["cfw", "3.1"], ["cfw", "5.1"], ["ch", "27"], ["ch", "28"], ["cb", "13"]],
  },
  {
    id: "pessoa-cristo", grupo: "Loci da teologia", titulo: "A pessoa de Cristo",
    resumo: "O Filho eterno assumiu a natureza humana verdadeira, de modo que duas naturezas inteiras, perfeitas e distintas foram unidas inseparavelmente em uma só pessoa, sem conversão, composição ou confusão (Calcedônia).",
    passagens: [
      { ref: "Jhn.1.14", nota: "O Verbo se fez carne." },
      { ref: "Php.2.5-11", nota: "Subsistindo em forma de Deus, esvaziou-se." },
      { ref: "Col.2.9", nota: "Nele habita toda a plenitude da divindade corporalmente." },
      { ref: "Heb.2.14-17", nota: "Semelhante aos irmãos em todas as coisas." },
      { ref: "Isa.9.6", nota: "Menino… Deus Forte." },
    ],
    confissoes: [["cfw", "8.2"], ["calc", "1"], ["bcw", "21"], ["bcw", "22"], ["ch", "35"], ["cb", "19"]],
  },
  {
    id: "obra-cristo", grupo: "Loci da teologia", titulo: "A obra de Cristo: profeta, sacerdote e rei",
    resumo: "Cristo, o único Mediador, exerce os ofícios de profeta, sacerdote e rei. Como sacerdote, ofereceu-se uma vez por todas em sacrifício substitutivo para satisfazer a justiça divina e reconciliar-nos com Deus, e intercede continuamente por nós.",
    passagens: [
      { ref: "Isa.53.4-6", nota: "Ele foi traspassado pelas nossas transgressões." },
      { ref: "Rom.3.21-26", nota: "Propiciação pela fé no seu sangue." },
      { ref: "2Co.5.21", nota: "Fez pecado por nós." },
      { ref: "Heb.9.11-14", nota: "Por seu próprio sangue entrou no santuário." },
      { ref: "Heb.7.25", nota: "Vive sempre para interceder." },
      { ref: "1Pe.3.18", nota: "O justo pelos injustos." },
    ],
    confissoes: [["cfw", "8.4"], ["cfw", "8.5"], ["bcw", "23"], ["bcw", "25"], ["ch", "31"], ["ch", "40"]],
    leitura: ["morte-da-morte", "gloria-de-cristo"],
  },
  {
    id: "justificacao", grupo: "Loci da teologia", titulo: "Justificação somente pela fé",
    resumo: "Deus justifica gratuitamente os eleitos, não infundindo justiça neles, mas perdoando seus pecados e imputando-lhes a obediência e a satisfação de Cristo, recebidas somente pela fé — a qual não está só, mas sempre acompanhada de todas as outras graças.",
    passagens: [
      { ref: "Rom.3.28", nota: "O homem é justificado pela fé, independentemente das obras da lei." },
      { ref: "Rom.4.4-8", nota: "A fé é imputada como justiça." },
      { ref: "Gal.2.16", nota: "Não por obras da lei, mas pela fé em Cristo." },
      { ref: "Php.3.8-9", nota: "Não tendo justiça própria." },
      { ref: "Hab.2.4", nota: "O justo viverá pela fé." },
      { ref: "Eph.2.8-10", nota: "Pela graça, mediante a fé; criados para boas obras." },
    ],
    confissoes: [["cfw", "11.1"], ["cfw", "11.2"], ["bcw", "33"], ["ch", "60"], ["ch", "61"], ["cb", "23"], ["art39", "XI"]],
    leitura: ["institutas", "divindade-gill"],
  },
  {
    id: "santificacao", grupo: "Loci da teologia", titulo: "Adoção, santificação e boas obras",
    resumo: "Os justificados são adotados como filhos e santificados real e pessoalmente pela virtude da morte e ressurreição de Cristo, pela Palavra e pelo Espírito: o domínio do pecado é destruído, embora a guerra continue até a glória. As boas obras são fruto e evidência da fé viva.",
    passagens: [
      { ref: "Rom.6.1-14", nota: "Mortos para o pecado, vivos para Deus." },
      { ref: "Gal.5.16-25", nota: "A carne e o Espírito; o fruto do Espírito." },
      { ref: "Rom.8.13-17", nota: "Pelo Espírito mortificais; espírito de adoção." },
      { ref: "1Th.4.3", nota: "Esta é a vontade de Deus: a vossa santificação." },
      { ref: "Php.2.12-13", nota: "Deus é quem opera em vós o querer e o realizar." },
    ],
    confissoes: [["cfw", "12.1"], ["cfw", "13.1"], ["cfw", "16.2"], ["bcw", "34"], ["bcw", "35"], ["ch", "86"]],
    leitura: ["mortificacao", "santidade", "afeicoes-religiosas"],
  },
  {
    id: "lei", grupo: "Loci da teologia", titulo: "A lei de Deus",
    resumo: "A lei moral, resumida nos Dez Mandamentos, obriga todos perpetuamente; não como pacto de obras para os crentes, mas como regra de vida que lhes mostra a vontade de Deus. A lei cerimonial foi cumprida em Cristo; a judicial expirou com o Estado de Israel, salvo a equidade geral.",
    passagens: [
      { ref: "Exo.20.1-17", nota: "O Decálogo." },
      { ref: "Mat.22.37-40", nota: "Os dois grandes mandamentos." },
      { ref: "Rom.7.12", nota: "A lei é santa." },
      { ref: "Rom.13.8-10", nota: "O amor é o cumprimento da lei." },
      { ref: "Col.2.16-17", nota: "Sombra das coisas vindouras." },
    ],
    confissoes: [["cfw", "19.1"], ["cfw", "19.3"], ["cfw", "19.5"], ["cfw", "19.6"], ["bcw", "40"], ["ch", "92"]],
    leitura: ["corpo-divindade"],
  },
  {
    id: "igreja", grupo: "Loci da teologia", titulo: "A igreja e os meios de graça",
    resumo: "A igreja universal invisível é o conjunto dos eleitos; a visível compõe-se dos que professam a verdadeira religião e de seus filhos. Cristo deu-lhe o ministério, os oráculos e as ordenanças; os meios de graça são a Palavra, os sacramentos e a oração.",
    passagens: [
      { ref: "Mat.16.18", nota: "Edificarei a minha igreja." },
      { ref: "Eph.4.11-16", nota: "Dons para a edificação do corpo." },
      { ref: "Act.2.42", nota: "Perseveravam na doutrina, comunhão, partir do pão e orações." },
      { ref: "1Ti.3.15", nota: "Coluna e baluarte da verdade." },
      { ref: "Rom.10.14-17", nota: "A fé vem pelo ouvir." },
    ],
    confissoes: [["cfw", "25.1"], ["cfw", "25.2"], ["bcw", "88"], ["cb", "27"], ["cb", "29"], ["ch", "54"]],
    leitura: ["pastor-reformado"],
  },
  {
    id: "sacramentos", grupo: "Loci da teologia", titulo: "Batismo e Ceia do Senhor",
    resumo: "Os sacramentos são sinais e selos do pacto da graça. Na Ceia, os crentes recebem e se alimentam de Cristo crucificado espiritualmente, pela fé (presença espiritual real, contra a transubstanciação e o memorialismo puro). Sobre o batismo, presbiterianos e reformados continentais batizam os filhos dos crentes (CFW 28); batistas reformados batizam somente os que professam a fé (CFB 1689, 29).",
    passagens: [
      { ref: "Mat.28.19", nota: "Batizando-os em nome do Pai, do Filho e do Espírito Santo." },
      { ref: "Act.2.38-39", nota: "A promessa é para vós e para vossos filhos." },
      { ref: "Col.2.11-12", nota: "Circuncisão de Cristo, sepultados com ele no batismo." },
      { ref: "1Co.11.23-26", nota: "A instituição da Ceia." },
      { ref: "1Co.10.16-17", nota: "Comunhão do sangue e do corpo de Cristo." },
    ],
    confissoes: [["cfw", "27.1"], ["cfw", "28.4"], ["cfw", "29.7"], ["cfb", "29.2"], ["cfb", "30.7"], ["ch", "75"], ["tig", "1"]],
  },
  {
    id: "culto", grupo: "Loci da teologia", titulo: "O culto e o princípio regulador",
    resumo: "O modo aceitável de adorar a Deus foi instituído por ele mesmo e limitado por sua vontade revelada; não pode ser adorado segundo invenções humanas. O dia do Senhor é o sábado cristão.",
    passagens: [
      { ref: "Deu.12.32", nota: "Nada acrescentarás nem diminuirás." },
      { ref: "Lev.10.1-3", nota: "Fogo estranho." },
      { ref: "Jhn.4.23-24", nota: "Em espírito e em verdade." },
      { ref: "Col.2.20-23", nota: "Culto de si mesmo." },
      { ref: "Act.20.7", nota: "No primeiro dia da semana." },
    ],
    confissoes: [["cfw", "21.1"], ["cfw", "21.7"], ["ch", "96"], ["bcw", "51"]],
  },
  {
    id: "escatologia", grupo: "Loci da teologia", titulo: "As últimas coisas",
    resumo: "Após a morte, a alma dos justos é aperfeiçoada e recebida na glória, aguardando a ressurreição do corpo. No último dia todos ressuscitarão e serão julgados por Cristo; os ímpios irão para o castigo eterno e os justos para a vida eterna, na nova criação.",
    passagens: [
      { ref: "1Th.4.13-18", nota: "A vinda do Senhor e a ressurreição." },
      { ref: "1Co.15.50-57", nota: "A vitória sobre a morte." },
      { ref: "Mat.25.31-46", nota: "O juízo final." },
      { ref: "Rev.21.1-5", nota: "Novo céu e nova terra." },
      { ref: "Php.1.21-23", nota: "Partir e estar com Cristo." },
    ],
    confissoes: [["cfw", "32.1"], ["cfw", "33.1"], ["bcw", "37"], ["bcw", "38"], ["ch", "57"], ["ch", "58"]],
  },
  {
    id: "solas", grupo: "Reforma", titulo: "Os cinco Solas da Reforma",
    resumo: "Sola Scriptura (a Escritura é a única regra infalível), Sola Gratia (salvação somente pela graça), Sola Fide (justificação somente pela fé), Solus Christus (Cristo é o único Mediador) e Soli Deo Gloria (somente a Deus a glória).",
    passagens: [
      { ref: "2Ti.3.16-17", nota: "Sola Scriptura." },
      { ref: "Eph.2.8-9", nota: "Sola Gratia, Sola Fide." },
      { ref: "1Ti.2.5", nota: "Solus Christus." },
      { ref: "Rom.11.36", nota: "Soli Deo Gloria." },
      { ref: "Act.4.12", nota: "Não há salvação em nenhum outro." },
    ],
    confissoes: [["bcw", "1"], ["cfw", "1.6"], ["cfw", "11.1"], ["ch", "1"]],
    leitura: ["institutas", "vontade-cativa"],
  },
];
