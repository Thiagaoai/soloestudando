// Knox: assistente de estudo (o mesmo do site). Responde só com base no material da passagem e cita [S#].
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Page, T, TextLink } from "@/components/ui";
import { SITE } from "@/lib/api";
import { openSiteHref } from "@/lib/links";
import { formatPassage, parseReference } from "@/lib/books";
import { askKnox, buildSources, knoxEnabled, type Msg, type Source } from "@/lib/knox";
import { F, useColors } from "@/lib/theme";

const SUGGESTIONS = [
  "O que este texto significa no contexto original?",
  "Explique as palavras-chave no hebraico/grego.",
  "Como Calvino e as confissões reformadas leem esta passagem?",
];

export default function Knox() {
  const params = useLocalSearchParams<{ ref?: string }>();
  return <Conversation key={params.ref || ""} initialRef={params.ref || "João 3:16"} />;
}

function Conversation({ initialRef }: { initialRef: string }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [ref, setRef] = useState(initialRef);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [consented, setConsented] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const activeRequest = useRef(0);
  const [status, setStatus] = useState<string | null>(null);
  const [sources, setSources] = useState<{ key: string; list: Source[] } | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    knoxEnabled().then(setEnabled);
  }, []);
  useEffect(() => () => { activeRequest.current += 1; }, []);

  const send = async (question: string, justConsented = false) => {
    if (busy || enabled !== true || !question.trim()) return;
    const r = parseReference(ref);
    if (!r.ok) return setStatus(r.error);
    if (!consented && !justConsented) {
      setPendingQuestion(question);
      return;
    }
    setPendingQuestion(null);
    const p = r.passage;
    const vStart = p.vStart || 1;
    const vEnd = p.vEnd || p.book.verses[p.chapter - 1];
    const label = formatPassage({ ...p, vStart, vEnd });
    const request = ++activeRequest.current;
    const history = msgs.filter((message) => message.content);
    const withQuestion: Msg[] = [...history, { role: "user", content: question }];
    setMsgs([...withQuestion, { role: "assistant", content: "" }]);
    setQ("");
    setBusy(true);
    setPreparing(true);
    setStatus(null);
    try {
      const list = sources?.key === label ? sources.list : await buildSources(p.book.id, p.chapter, vStart, vEnd);
      if (request !== activeRequest.current) return;
      setSources({ key: label, list });
      setPreparing(false);
      await askKnox(label, question, list, history, (content) => {
        if (request === activeRequest.current) setMsgs([...withQuestion, { role: "assistant", content }]);
      });
    } catch (e) {
      if (request === activeRequest.current) {
        setMsgs(history);
        setQ(question);
        setStatus(e instanceof Error ? e.message : "Erro ao consultar o Knox.");
      }
    } finally {
      if (request === activeRequest.current) setBusy(false);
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
            <Image source={msgs.length ? require("@/assets/images/knox-avatar.webp") : require("@/assets/images/knox-retrato.webp")} accessibilityLabel="Knox, personagem do Solo Estudando" style={{ width: 76, height: 76, borderRadius: 4 }} />
            <View style={{ flex: 1 }}>
              <T kind="title" style={{ fontFamily: F.sansMed, fontSize: 32, letterSpacing: -1.2 }}>Knox</T>
              <T kind="muted">Assistente de estudo bíblico por IA</T>
            </View>
          </View>
          <TextInput
            value={ref}
            accessibilityLabel="Passagem bíblica"
            editable={!busy}
            onChangeText={(value) => {
              setRef(value);
              setMsgs([]);
              setSources(null);
              setPendingQuestion(null);
              setStatus(null);
            }}
            autoCorrect={false}
            selectionColor={c.accent}
            underlineColorAndroid="transparent"
            style={{ marginTop: 28, fontFamily: F.sansMed, fontSize: 17, color: c.ink, borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 8 }}
          />
          {enabled === false && <T kind="muted" style={{ marginTop: 12 }}>O Knox está desativado no servidor no momento.</T>}
          {msgs.length === 0 && !pendingQuestion && (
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
              <Answer key={i} passage={sources?.key || ref} text={m.content} streaming={busy && i === msgs.length - 1} preparing={preparing && busy && i === msgs.length - 1} />
            ),
          )}
          {pendingQuestion && (
            <View style={{ marginTop: 20, gap: 10 }}>
              <T style={{ fontFamily: F.sansMed }}>Usar o Knox nesta conversa?</T>
              <T kind="muted">Sua pergunta, as mensagens anteriores e os trechos bíblicos usados no estudo serão enviados à Anthropic para gerar a resposta.</T>
              <TextLink onPress={() => openSiteHref("/privacidade")}>Ler a política de privacidade</TextLink>
              <TextLink onPress={() => { setConsented(true); send(pendingQuestion, true); }}>Permitir e enviar</TextLink>
              <TextLink muted onPress={() => setPendingQuestion(null)}>Cancelar</TextLink>
            </View>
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
          <View style={{ marginTop: 6 }}>
            <TextLink muted onPress={() => openSiteHref("/fontes#retrato-knox")}>Sobre as ilustrações do Knox</TextLink>
          </View>
        </Page>
      </ScrollView>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 24, paddingVertical: 10, borderTopWidth: 1, borderTopColor: c.line }}>
        <TextInput
          value={q}
          onChangeText={(value) => { setQ(value); setPendingQuestion(null); }}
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
const expressions = {
  reading: require("@/assets/images/knox-lendo.webp"),
  thinking: require("@/assets/images/knox-pensando.webp"),
  answering: require("@/assets/images/knox-respondendo.webp"),
};

function Answer({ text, passage, streaming, preparing }: { text: string; passage: string; streaming: boolean; preparing: boolean }) {
  const [report, setReport] = useState<"idle" | "confirm" | "sending" | "sent" | "error">("idle");
  const [protocol, setProtocol] = useState("");
  const sendReport = async () => {
    setReport("sending");
    try {
      const response = await fetch(`${SITE}/api/suporte`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo: "resposta-knox", mensagem: `${passage}\n\n${text}`.slice(0, 6000) }),
      });
      if (response.status !== 201) throw new Error("report");
      const receipt = await response.json() as { protocolo: string };
      setProtocol(receipt.protocolo);
      setReport("sent");
    } catch {
      setReport("error");
    }
  };
  const c = useColors();
  return (
    <View style={{ marginTop: 14 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <Image source={preparing ? expressions.reading : streaming && !text ? expressions.thinking : expressions.answering} accessible={false} style={{ width: 32, height: 32, borderRadius: 16 }} />
        <T kind="small" style={{ fontFamily: F.sansMed }}>{preparing ? "Knox está lendo" : streaming ? (text ? "Knox está respondendo" : "Knox está pensando") : "Knox"}</T>
      </View>
      {text.length > 0 && text.replace(/\*\*/g, "").split("\n").map((line, k) => {
        const h = line.match(/^#{1,4}\s+(.*)/);
        if (h) return <Text key={k} style={{ fontFamily: F.display, fontSize: 19, lineHeight: 28, color: c.ink, marginTop: 18, marginBottom: 2 }}>{h[1]}</Text>;
        if (!line.trim()) return <View key={k} style={{ height: 8 }} />;
        return (
          <Text key={k} selectable style={{ color: c.ink, fontFamily: F.sans, fontSize: 16, lineHeight: 26 }}>
            {line.replace(/^(\s*)- /, "$1–  ")}
          </Text>
        );
      })}
      {text.length > 0 && !streaming && (
        <View style={{ marginTop: 8, gap: 6 }}>
          {report === "idle" ? (
            <TextLink muted onPress={() => setReport("confirm")}>Denunciar resposta</TextLink>
          ) : report === "sent" ? (
            <T kind="small">Denúncia enviada. Protocolo {protocol}.</T>
          ) : (
            <>
              <T kind="small">{report === "error" ? "O envio falhou. " : ""}Enviar esta resposta e a referência bíblica para a equipe revisar?</T>
              <TextLink onPress={() => report !== "sending" && sendReport()}>{report === "sending" ? "Enviando…" : "Confirmar denúncia"}</TextLink>
              <TextLink muted onPress={() => report !== "sending" && setReport("idle")}>Cancelar</TextLink>
            </>
          )}
        </View>
      )}
    </View>
  );
}
