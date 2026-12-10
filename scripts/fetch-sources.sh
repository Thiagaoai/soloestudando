#!/usr/bin/env bash
# Baixa as fontes abertas para .cache/raw (necessário apenas para regenerar public/data).
set -euo pipefail
cd "$(dirname "$0")/.."
R=.cache/raw; mkdir -p $R/step $R/ebible $R/misc $R/strongs $R/creeds $R/theo .cache/parsed
B="https://raw.githubusercontent.com/STEPBible/STEPBible-Data/master"
q(){ python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$1"; }
dl(){ curl -sSL -o "$2" "$B/$(q "$1")"; }
dl "Lexicons/TBESG - Translators Brief lexicon of Extended Strongs for Greek - STEPBible.org CC BY.txt" $R/step/TBESG.txt
dl "Lexicons/TBESH - Translators Brief lexicon of Extended Strongs for Hebrew - STEPBible.org CC BY.txt" $R/step/TBESH.txt
dl "Translators Amalgamated OT+NT/TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt" $R/step/TAGNT1.txt
dl "Translators Amalgamated OT+NT/TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt" $R/step/TAGNT2.txt
dl "Translators Amalgamated OT+NT/TAHOT Gen-Deu - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt" $R/step/TAHOT1.txt
dl "Translators Amalgamated OT+NT/TAHOT Jos-Est - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt" $R/step/TAHOT2.txt
dl "Translators Amalgamated OT+NT/TAHOT Job-Sng - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt" $R/step/TAHOT3.txt
dl "Translators Amalgamated OT+NT/TAHOT Isa-Mal - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt" $R/step/TAHOT4.txt
dl "Versification/TVTMS - Translators Versification Traditions with Methodology for Standardisation for Eng+Heb+Lat+Grk+Others - STEPBible.org CC BY.txt" $R/step/TVTMS.txt
dl "Proper Nouns/TIPNR - Translators Individualised Proper Names with all References - STEPBible.org CC BY.txt" $R/step/TIPNR.txt
for id in porbr2018 porbrbsl eng-kjv2006 grcbrent eng-Brenton; do
  curl -sSL -o $R/ebible/${id}_vpl.zip https://ebible.org/Scriptures/${id}_vpl.zip
  unzip -o -q $R/ebible/${id}_vpl.zip -d $R/ebible/${id}_vpl
done
curl -sSL -o $R/misc/cross_references.zip https://a.openbible.info/data/cross-references.zip && unzip -o -q $R/misc/cross_references.zip -d $R/misc
S=https://raw.githubusercontent.com/openscriptures/strongs/master
curl -sSL -o $R/strongs/greek.js $S/greek/strongs-greek-dictionary.js
curl -sSL -o $R/strongs/hebrew.js $S/hebrew/strongs-hebrew-dictionary.js
for c in westminster_confession_of_faith westminster_larger_catechism heidelberg_catechism belgic_confession_of_faith canons_of_dort london_baptist_1689 1695_baptist_catechism keachs_catechism puritan_catechism second_helvetic_confession first_helvetic_confession scots_confession french_confession_of_faith first_confession_of_basel tetrapolitan_confession consensus_tigurinus zwinglis_67_articles ten_theses_of_berne catechism_for_young_children abstract_of_principles apostles_creed nicene_creed athanasian_creed chalcedonian_definition; do
  curl -sSL -o $R/creeds/$c.json https://raw.githubusercontent.com/NonlinearFruit/Creeds.json/master/creeds/$c.json
done
for f in books chapters people places events peopleGroups easton; do
  curl -sSL -o $R/theo/$f.json https://raw.githubusercontent.com/robertrouse/theographic-bible-metadata/master/json/$f.json
done
mkdir -p $R/lex
for f in BrownDriverBriggs.xml LexicalIndex.xml HebrewStrong.xml; do curl -sSL -o $R/lex/$f https://raw.githubusercontent.com/openscriptures/HebrewLexicon/master/$f; done
curl -sSL -o $R/lex/dodson.csv https://raw.githubusercontent.com/biblicalhumanities/Dodson-Greek-Lexicon/master/dodson.csv
# Breve Catecismo com os textos-prova de 1648 (domínio público)
curl -sSL -A 'Mozilla/5.0' -o $R/misc/tws_wsc.html https://thewestminsterstandard.org/westminster-shorter-catechism/
node scripts/parse-wsc.mjs
echo "Fontes baixadas. Agora: npm run data"
