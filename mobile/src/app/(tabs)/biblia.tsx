// Bíblia: digite uma passagem ou escolha livro e capítulo. Lista de texto, sem caixas.
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chip, Page, T, TextLink } from "@/components/ui";
import { BOOKS, parseReference, type Book } from "@/lib/books";
import { F, useColors } from "@/lib/theme";

const open = (slug: string, cap: number, v = "") => router.push({ pathname: "/ler/[livro]/[cap]", params: { livro: slug, cap: String(cap), v } });

export default function Biblia() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [test, setTest] = useState<"AT" | "NT">("NT");
  const [book, setBook] = useState<Book | null>(null);
  const books = useMemo(() => BOOKS.filter((b) => b.testament === test), [test]);

  const go = () => {
    const r = parseReference(q);
    if (!r.ok) return setErr(r.error);
    setErr(null);
    open(r.passage.book.slug, r.passage.chapter, r.passage.vStart ? String(r.passage.vStart) : "");
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 48, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Page>
        <T kind="title">Bíblia</T>
        <TextInput
          value={q}
          onChangeText={setQ}
          onSubmitEditing={go}
          placeholder="Ir para… (Rm 8:28, Jo 3, Sl 23)"
          placeholderTextColor={c.muted}
          returnKeyType="go"
          autoCorrect={false}
          style={{ marginTop: 20, fontFamily: F.sans, fontSize: 17, color: c.ink, borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 10 }}
        />
        {err && <T kind="muted" style={{ color: c.accent, marginTop: 8 }}>{err}</T>}

        {book ? (
          <View style={{ marginTop: 32 }}>
            <TextLink muted onPress={() => setBook(null)}>Livros</TextLink>
            <T kind="h2" style={{ marginTop: 12, marginBottom: 16 }}>{book.pt}</T>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {Array.from({ length: book.chapters }, (_, i) => (
                <Pressable key={i} onPress={() => open(book.slug, i + 1)} style={{ width: "16.66%", paddingVertical: 14 }}>
                  <Text style={{ fontFamily: F.sans, fontSize: 17, color: c.ink, textAlign: "center" }}>{i + 1}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <>
            <View style={{ flexDirection: "row", gap: 20, marginTop: 28, marginBottom: 12 }}>
              <Chip active={test === "AT"} onPress={() => setTest("AT")}>Antigo Testamento</Chip>
              <Chip active={test === "NT"} onPress={() => setTest("NT")}>Novo Testamento</Chip>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {books.map((b) => (
                <Pressable key={b.id} onPress={() => (b.chapters === 1 ? open(b.slug, 1) : setBook(b))} style={{ width: "50%", paddingVertical: 11 }}>
                  <Text style={{ fontFamily: F.sans, fontSize: 17, color: c.ink }}>{b.pt}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </Page>
    </ScrollView>
  );
}
