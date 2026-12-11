// Knox: assistente de estudo (o mesmo do site). Responde só com base no material da passagem e cita [S#].
import { Image } from "expo-image";
import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Page, T, TextLink } from "@/components/ui";
import { formatPassage, parseReference } from "@/lib/books";
import { askKnox, buildSources, knoxEnabled, type Msg, type Source } from "@/lib/knox";
import { F, useColors } from "@/lib/theme";

const SUGGESTIONS = [
  "O que este texto significa no contexto original?",
  "Explique as palavras-chave no hebraico/grego.",
  "Como Calvino e as confissões reformadas leem esta passagem?",
];

export default function Knox() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ ref?: string }>();
  const [ref, setRef] = useState(params.ref || "João 3:16");
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [sources, setSources] = useState<{ key: string; list: Source[] } | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    knoxEnabled().then(setEnabled);
  }, []);
  useEffect(() => {
    if (params.ref) {
      setRef(params.ref);
      setMsgs([]);
    }
  }, [params.ref]);

  const send = async (question: string) => {
    const r = parseReference(ref);
    if (!r.ok) return setStatus(r.error);
    const p = r.passage;
    const vStart = p.vStart || 1;
    const vEnd = p.vEnd || p.book.verses[p.chapter - 1];
    const label = formatPassage({ ...p, vStart, vEnd });
    setBusy(true);
    setStatus("Reunindo o material de estudo…");
    try {
      let list = sources?.key === label ? sources.list : null;
      if (!list) {
        list = await buildSources(p.book.id, p.chapter, vStart, vEnd);
        setSources({ key: label, list });
      }
      const history = msgs;
      setMsgs([...history, { role: "user", content: question }, { role: "assistant", content: "" }]);
      setQ("");
      setStatus(null);
      await askKnox(label, question, list, history, (t) =>
        setMsgs((m) => {
          const x = [...m];
          x[x.length - 1] = { role: "assistant", content: t };
          return x;
        }),
      );
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Erro ao consultar o Knox.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        ref={scroll}
        onContentSizeChange={() => msgs.length && scroll.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 48, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <Page>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <Image source={require("@/assets/images/knox-retrato.webp")} accessible={false} style={{ width: 76, height: 91, borderRadius: 4 }} />
            <View style={{ flex: 1 }}>
              <T kind="title" style={{ fontFamily: F.sansMed, fontSize: 32, letterSpacing: -1.2 }}>Knox</T>
              <T kind="muted">Assistente de estudo bíblico por IA</T>
            </View>
          </View>
          <TextInput
            value={ref}
            accessibilityLabel="Passagem bíblica"
            onChangeText={(t) => (setRef(t), setMsgs([]))}
            autoCorrect={false}
            selectionColor={c.accent}
            underlineColorAndroid="transparent"
            style={{ marginTop: 28, fontFamily: F.sansMed, fontSize: 17, color: c.ink, borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 8 }}
          />
          {enabled === false && <T kind="muted" style={{ marginTop: 12 }}>O Knox está desativado no servidor no momento.</T>}
          {msgs.length === 0 && (
            <View style={{ marginTop: 24, gap: 14 }}>
              {SUGGESTIONS.map((x) => (
                <TextLink key={x} onPress={() => !busy && send(x)}>{x}</TextLink>
              ))}
            </View>
          )}
          {msgs.map((m, i) =>
            m.role === "user" ? (
              <Text key={i} style={{ marginTop: 28, color: c.muted, fontFamily: F.sansMed, fontSize: 15, lineHeight: 22 }}>{m.content}</Text>
            ) : (
              <Answer key={i} text={m.content} />
            ),
          )}
          {status && <T kind="muted" style={{ marginTop: 16 }}>{status}</T>}
          {sources && msgs.length > 0 && !busy && (
            <View style={{ marginTop: 24, gap: 2 }}>
              <T kind="small">Material enviado ao Knox</T>
              {sources.list.map((x) => (
                <T key={x.id} kind="small">[{x.id}] {x.label}</T>
              ))}
            </View>
          )}
          <T kind="small" style={{ marginTop: 24 }}>Confira as fontes das respostas. Textos da ESV e da API.Bible ficam fora da consulta.</T>
          <T kind="small" style={{ marginTop: 8 }}>
            <Link href="https://commons.wikimedia.org/wiki/File:Portrait_of_John_Knox_%284671577%29.jpg" style={{ color: c.accent }}>Gravura de William Holl, c. 1860.</Link>
            {" Biblioteca Nacional do País de Gales. Domínio público."}
          </T>
        </Page>
      </ScrollView>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 24, paddingVertical: 10, borderTopWidth: 1, borderTopColor: c.line }}>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Sua pergunta"
          placeholderTextColor={c.muted}
          selectionColor={c.accent}
          underlineColorAndroid="transparent"
          multiline
          style={{ flex: 1, maxHeight: 110, fontFamily: F.sans, fontSize: 16, color: c.ink, paddingVertical: 10 }}
        />
        <TextLink onPress={() => !busy && q.trim() && enabled !== false && send(q.trim())}>{busy ? "…" : "Enviar"}</TextLink>
      </View>
    </KeyboardAvoidingView>
  );
}

/** resposta com marcação mínima: títulos (#) viram linhas em serifada; negrito (**) é removido */
function Answer({ text }: { text: string }) {
  const c = useColors();
  return (
    <View style={{ marginTop: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <Image source={require("@/assets/images/knox-avatar.webp")} accessible={false} style={{ width: 32, height: 32, borderRadius: 16 }} />
        <T kind="small" style={{ fontFamily: F.sansMed }}>Knox</T>
      </View>
      {!text ? <T kind="muted">Lendo a passagem…</T> : text.replace(/\*\*/g, "").split("\n").map((line, k) => {
        const h = line.match(/^#{1,4}\s+(.*)/);
        if (h) return <Text key={k} style={{ fontFamily: F.display, fontSize: 19, lineHeight: 28, color: c.ink, marginTop: 18, marginBottom: 2 }}>{h[1]}</Text>;
        if (!line.trim()) return <View key={k} style={{ height: 8 }} />;
        return (
          <Text key={k} selectable style={{ color: c.ink, fontFamily: F.sans, fontSize: 16, lineHeight: 26 }}>
            {line.replace(/^(\s*)- /, "$1–  ")}
          </Text>
        );
      })}
    </View>
  );
}
