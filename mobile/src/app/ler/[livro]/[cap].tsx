// Leitura do capítulo. Toque num versículo: painel com o original palavra por palavra, destaques, nota e Knox.
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Chip, Loading, Page, T, TextLink, s } from "@/components/ui";
import {
  apiBibleVersions, getApiBibleChapter, getChapterText, getLex, getOrig, getOrigPt, ORIGINAL_CREDIT, VERSION_CREDIT, VERSIONS,
  type ApiBibleVersion, type FreeVersion, type LexEntry, type OrigChapter, type ReadVersion,
} from "@/lib/api";
import { BOOK_BY_SLUG, nextChapter, prevChapter } from "@/lib/books";
import { parseGreekMorph, parseHebrewMorph } from "@/lib/morph";
import { deleteNote, listNotes, refKey, saveNote, setHighlight, useHighlights, useStoreEvent, type Note } from "@/lib/store";
import { F, HL_COLORS, useColors } from "@/lib/theme";
import { toWords, type Word } from "@/lib/words";

export default function Ler() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { livro, cap, v } = useLocalSearchParams<{ livro: string; cap: string; v?: string }>();
  const book = BOOK_BY_SLUG[livro];
  const chapter = Number(cap) || 1;
  const [version, setVersion] = useState<ReadVersion>("blivre");
  const [apiOk, setApiOk] = useState<string[]>([]);
  const [verses, setVerses] = useState<string[] | null>(null);
  const [copyright, setCopyright] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [pickVersion, setPickVersion] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const hl = useHighlights();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const ys = useRef<Record<number, number>>({});
  const focus = v ? Number(v) : null;

  useEffect(() => {
    apiBibleVersions().then(setApiOk);
  }, []);

  useEffect(() => {
    if (!book) return;
    let alive = true;
    setVerses(null);
    setErr(null);
    setCopyright("");
    const meta = VERSIONS.find((x) => x.id === version)!;
    if (meta.api) {
      // API.Bible: sem cache; o texto vive só nesta tela
      getApiBibleChapter(version as ApiBibleVersion, book.id, chapter)
        .then((j) => alive && (setVerses(j.verses), setCopyright(j.copyright)))
        .catch(() => alive && setErr("Esta tradução não está disponível agora."));
    } else {
      getChapterText(version as FreeVersion, book.id, chapter)
        .then((t) => alive && setVerses(t))
        .catch(() => alive && setErr("Sem conexão. Tente de novo."));
    }
    return () => {
      alive = false;
    };
  }, [book, chapter, version]);

  const loadNotes = useCallback(() => {
    if (book) listNotes({ book: book.id, chapter }).then(setNotes);
  }, [book, chapter]);
  useEffect(loadNotes, [loadNotes]);
  useStoreEvent("notes", loadNotes);

  if (!book) return <T style={{ padding: 20 }}>Livro não encontrado.</T>;
  const prev = prevChapter(book, chapter);
  const next = nextChapter(book, chapter);
  const credit = VERSIONS.find((x) => x.id === version)!;
  const noted = new Set(notes.flatMap((n) => (n.v_start ? Array.from({ length: (n.v_end || n.v_start) - n.v_start + 1 }, (_, i) => n.v_start! + i) : [])));

  return (
    <>
      <Stack.Screen
        options={{
          title: `${book.pt} ${chapter}`,
          headerRight: () => (
            <Pressable onPress={() => setPickVersion(true)} hitSlop={10} style={{ paddingHorizontal: 8 }}>
              <Text style={{ fontFamily: F.sansBold, color: c.accent }}>{credit.short}</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: insets.bottom + 40 }}>
        <Page>
        <T kind="small" style={{ marginBottom: 16 }}>Toque num versículo para ver o original.</T>
        {err && <T kind="muted">{err}</T>}
        {!verses && !err && <Loading />}
        {verses?.map((t, i) => {
          const n = i + 1;
          const highlight = HL_COLORS[hl[`${book.id}.${chapter}.${n}`]];
          const verseBackground = highlight ? highlight + "55" : focus === n ? c.accentSoft : "transparent";
          return (
            <Pressable
              key={n}
              onPress={() => setSel(n)}
              onLayout={(e) => {
                ys.current[n] = e.nativeEvent.layout.y;
                if (focus === n) scroll.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 80), animated: false });
              }}
              style={({ pressed }) => ({
                borderRadius: 8,
                paddingHorizontal: 4,
                marginHorizontal: -4,
                backgroundColor: pressed ? c.accentSoft : verseBackground,
              })}
            >
              <Text style={{ fontFamily: F.reading, fontSize: 19, lineHeight: 33, color: c.ink }}>
                <Text style={{ fontFamily: F.sans, fontSize: 11, color: c.muted }}>{n}  </Text>
                {t.replace(/[‹›¶]/g, "")}
                {noted.has(n) ? <Text style={{ fontFamily: F.sans, fontSize: 11, color: c.muted }}>  nota</Text> : null}
              </Text>
            </Pressable>
          );
        })}
        {verses && (
          <View style={{ marginTop: 18, gap: 4 }}>
            <T kind="small">{credit.api ? `${copyright || credit.label} · API.Bible (api.bible)` : VERSION_CREDIT[version]}</T>
            <T kind="small">{ORIGINAL_CREDIT}</T>
          </View>
        )}
        <View style={[s.row, { justifyContent: "space-between", marginTop: 20 }]}>
          {prev ? (
            <TextLink muted onPress={() => router.setParams({ livro: prev.book.slug, cap: String(prev.chapter), v: "" })}>{`${prev.book.abbr} ${prev.chapter}`}</TextLink>
          ) : <View />}
          {next ? (
            <TextLink onPress={() => router.setParams({ livro: next.book.slug, cap: String(next.chapter), v: "" })}>{`${next.book.abbr} ${next.chapter}`}</TextLink>
          ) : <View />}
        </View>
        </Page>
      </ScrollView>

      <Modal visible={pickVersion} transparent animationType="fade" onRequestClose={() => setPickVersion(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "#0008", justifyContent: "flex-end" }} onPress={() => setPickVersion(false)}>
          <View style={{ backgroundColor: c.panel, borderTopLeftRadius: 10, borderTopRightRadius: 10, padding: 18, paddingBottom: insets.bottom + 18, gap: 6 }}>
            <T kind="h2" style={{ marginBottom: 6 }}>Tradução</T>
            {VERSIONS.filter((x) => !x.api || apiOk.includes(x.id)).map((x) => (
              <Pressable key={x.id} onPress={() => (setVersion(x.id), setPickVersion(false))} style={{ paddingVertical: 10 }}>
                <T style={{ fontFamily: version === x.id ? F.sansBold : F.sans, color: version === x.id ? c.accent : c.ink }}>{x.label}</T>
              </Pressable>
            ))}
            <T kind="small">Traduções da API.Bible são lidas na hora, sem cópia no aparelho, e não são enviadas ao Knox.</T>
          </View>
        </Pressable>
      </Modal>

      {sel !== null && (
        <VersePanel
          bookId={book.id}
          bookName={book.pt}
          chapter={chapter}
          verse={sel}
          text={verses?.[sel - 1] || ""}
          isApi={!!credit.api}
          notes={notes.filter((n) => n.v_start === sel)}
          onClose={() => setSel(null)}
          onNav={(d) => setSel((x) => Math.min(Math.max(1, (x || 1) + d), verses?.length || 1))}
        />
      )}
    </>
  );
}

function VersePanel(p: { bookId: string; bookName: string; chapter: number; verse: number; text: string; isApi: boolean; notes: Note[]; onClose: () => void; onNav: (d: number) => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [orig, setOrig] = useState<OrigChapter | null>(null);
  const [pt, setPt] = useState<Record<string, string[]> | null>(null);
  const [word, setWord] = useState<Word | null>(null);
  const [noteText, setNoteText] = useState(p.notes[0]?.text || "");
  const [editing, setEditing] = useState(false);
  const hl = useHighlights();
  const key = `${p.bookId}.${p.chapter}.${p.verse}`;

  useEffect(() => {
    getOrig(p.bookId, p.chapter).then(setOrig).catch(() => setOrig(null));
    getOrigPt(p.bookId, p.chapter).then(setPt);
  }, [p.bookId, p.chapter]);
  useEffect(() => {
    setWord(null);
    setEditing(false);
    setNoteText(p.notes[0]?.text || "");
  }, [p.verse, p.notes]);

  const words = useMemo(() => {
    if (!orig) return [];
    const ws = toWords(orig.lang, orig.v[p.verse] || []);
    const g = pt?.[String(p.verse)];
    if (g) ws.forEach((w, i) => g[i] && (w.pt = g[i]));
    return ws.filter((w) => w.lang === "he" || w.inNA);
  }, [orig, pt, p.verse]);
  const he = orig?.lang === "he";

  const save = async () => {
    const existing = p.notes[0];
    if (!noteText.trim() && existing) await deleteNote(existing.id);
    else if (noteText.trim())
      await saveNote({ id: existing?.id, ref: refKey(p.bookId, p.chapter, p.verse), book: p.bookId, chapter: p.chapter, v_start: p.verse, v_end: p.verse, text: noteText.trim() });
    setEditing(false);
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={p.onClose}>
      <View style={{ flex: 1, backgroundColor: "#0006", justifyContent: "flex-end" }}>
        <Pressable style={{ flex: 1 }} onPress={p.onClose} />
        <View style={{ maxHeight: "82%", backgroundColor: c.bg, borderTopLeftRadius: 10, borderTopRightRadius: 10, paddingBottom: insets.bottom }}>
          <View style={[s.row, { justifyContent: "space-between", padding: 16, paddingBottom: 8 }]}>
            <Pressable onPress={() => p.onNav(-1)} hitSlop={12}><Ionicons name="chevron-back" size={22} color={c.accent} /></Pressable>
            <T kind="h2">{p.bookName} {p.chapter}:{p.verse}</T>
            <View style={s.row}>
              <Pressable onPress={() => p.onNav(1)} hitSlop={12}><Ionicons name="chevron-forward" size={22} color={c.accent} /></Pressable>
              <Pressable onPress={p.onClose} hitSlop={12} style={{ marginLeft: 10 }}><Ionicons name="close" size={24} color={c.muted} /></Pressable>
            </View>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 14 }} keyboardShouldPersistTaps="handled">
            <Text style={{ fontFamily: F.reading, fontSize: 17, lineHeight: 28, color: c.ink }}>{p.text.replace(/[‹›¶]/g, "")}</Text>

            <View>
              <T kind="label">{he ? "Hebraico · palavra por palavra (leia da direita para a esquerda)" : "Grego · palavra por palavra"}</T>
              {!orig && <Loading label="Carregando o original…" />}
              <View style={[s.wrap, { marginTop: 8, flexDirection: he ? "row-reverse" : "row" }]}>
                {words.map((w) => (
                  <Pressable
                    key={w.index}
                    onPress={() => setWord(word?.index === w.index ? null : w)}
                    style={{ alignItems: "center", minWidth: 60, paddingVertical: 8, paddingHorizontal: 6, borderRadius: 10, backgroundColor: word?.index === w.index ? c.accentSoft : "transparent" }}
                  >
                    <Text style={{ fontFamily: he ? F.hebrew : F.greek, fontSize: he ? 24 : 20, lineHeight: he ? 36 : 28, color: c.ink }}>{w.text}</Text>
                    <Text style={{ fontFamily: F.readingItalic, fontSize: 12, color: c.muted }}>{w.translit}</Text>
                    <Text style={{ fontFamily: F.sansMed, fontSize: 12, color: c.ink, maxWidth: 120, textAlign: "center" }}>{(w.pt || w.gloss).replace(/[<>]/g, "")}</Text>
                    <Text style={{ fontFamily: F.sans, fontSize: 10, color: c.accent }}>{w.strong}</Text>
                  </Pressable>
                ))}
              </View>
              {word && <WordDetail w={word} />}
              <T kind="small" style={{ marginTop: 8 }}>
                {ORIGINAL_CREDIT}
                {pt ? " · glosas em português por tradução automática" : ""}
              </T>
            </View>

            <View>
              <T kind="label">Destacar</T>
              <View style={[s.row, { marginTop: 8 }]}>
                {Object.entries(HL_COLORS).map(([name, col]) => (
                  <Pressable
                    key={name}
                    accessibilityLabel={`Destacar em ${name}`}
                    onPress={() => setHighlight(p.bookId, p.chapter, [p.verse], hl[key] === name ? null : name)}
                    style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: col, borderWidth: hl[key] === name ? 3 : 1, borderColor: hl[key] === name ? c.ink : c.line }}
                  />
                ))}
                {hl[key] && <Chip onPress={() => setHighlight(p.bookId, p.chapter, [p.verse], null)}>Tirar</Chip>}
              </View>
            </View>

            <View>
              <T kind="label">Nota</T>
              {editing ? (
                <View style={{ gap: 8, marginTop: 8 }}>
                  <TextInput
                    value={noteText}
                    onChangeText={setNoteText}
                    multiline
                    autoFocus
                    placeholder="Escreva sua nota…"
                    placeholderTextColor={c.muted}
                    style={{ minHeight: 90, fontFamily: F.sans, fontSize: 15, color: c.ink, borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 8, textAlignVertical: "top" }}
                  />
                  <View style={s.row}>
                    <Button title="Salvar" onPress={save} />
                    <Button kind="ghost" title="Cancelar" onPress={() => setEditing(false)} />
                  </View>
                </View>
              ) : (
                <Pressable onPress={() => setEditing(true)} style={{ marginTop: 8, paddingVertical: 8 }}>
                  <T kind={p.notes[0] ? "body" : "muted"}>{p.notes[0]?.text || "Escrever uma nota"}</T>
                </Pressable>
              )}
            </View>

            <Button
              kind="outline"
              title="Perguntar ao Knox sobre este versículo"
              onPress={() => {
                p.onClose();
                router.push({ pathname: "/knox", params: { ref: `${p.bookName} ${p.chapter}:${p.verse}` } });
              }}
            />
            {p.isApi && <T kind="small">O Knox usa a Bíblia Livre, a KJV e o original; o texto da API.Bible não é enviado.</T>}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function WordDetail({ w }: { w: Word }) {
  const c = useColors();
  const [lex, setLex] = useState<{ key: string; entry: LexEntry } | null | undefined>(undefined);
  useEffect(() => {
    setLex(undefined);
    if (w.strong) getLex(w.strong).then(setLex).catch(() => setLex(null));
  }, [w.strong]);
  const morph = w.lang === "he" ? parseHebrewMorph(w.morph) : parseGreekMorph(w.morph);
  const e = lex?.entry;
  const strip = (x: string) => x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return (
    <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: c.line, gap: 6 }}>
      <Text style={{ fontFamily: w.lang === "he" ? F.hebrew : F.greek, fontSize: 26, color: c.ink }}>{e?.l || w.text}</Text>
      {e && <T kind="muted">{e.t} · {lex!.key} · {e.n} ocorrências</T>}
      <T><Text style={{ fontFamily: F.sansBold }}>Morfologia: </Text>{morph.summary} <Text style={{ color: c.muted }}>({w.morph})</Text></T>
      {lex === undefined && <Loading label="Léxico…" />}
      {e && (
        <>
          <T><Text style={{ fontFamily: F.sansBold }}>Glosa: </Text>{e.pt?.g || e.g}</T>
          {e.s?.def && <T><Text style={{ fontFamily: F.sansBold }}>Strong: </Text>{e.pt?.def || e.s.def}</T>}
          {e.s?.kjv && <T kind="muted">KJV: {e.s.kjv}</T>}
          {e.d && <T kind="muted" numberOfLines={8}>Abbott-Smith: {strip(e.pt?.d || e.d)}</T>}
          {e.bdb && <T kind="muted" numberOfLines={8}>BDB: {strip(e.pt?.bdb || e.bdb)}</T>}
          <T kind="small">
            Léxico: Strong (domínio público){e.d ? ", Abbott-Smith (domínio público)" : ""}{e.bdb ? ", Brown-Driver-Briggs (1906)" : ""} · STEPBible (CC BY 4.0)
            {e.pt ? " · português por tradução automática" : ""}
          </T>
          <Pressable onPress={() => router.push({ pathname: "/site", params: { path: `/lexico/${lex!.key}` } })}>
            <T style={{ color: c.accent, fontFamily: F.sansBold, fontSize: 14 }}>Estudo completo da palavra</T>
          </Pressable>
        </>
      )}
    </View>
  );
}
