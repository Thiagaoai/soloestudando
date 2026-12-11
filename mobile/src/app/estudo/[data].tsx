// Estudo do dia: uma parte por tela (Leitura, Palavra, Contexto, Tradição, Devocional, Concluir).
import { router, Stack, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Loading, Page, ReviewBadge, Sources, T, TextLink } from "@/components/ui";
import { dayNum, getDevIndex, getDevocional, setDone, streak, todayNY, useDone, type Devocional } from "@/lib/devocional";
import { openSiteHref } from "@/lib/links";
import { useSession } from "@/lib/supabase";
import { F, useColors } from "@/lib/theme";

function Section({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <View>
      <T kind="small" style={{ letterSpacing: 0.3 }}>{kicker}</T>
      <T kind="title" style={{ marginTop: 4, marginBottom: 20 }}>{title}</T>
      {children}
    </View>
  );
}

function Toggle({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ marginTop: 8 }}>
      <Pressable onPress={() => setOpen(!open)} hitSlop={6}>
        <T kind="small">{open ? "Ocultar" : label}</T>
      </Pressable>
      {open && <View style={{ marginTop: 6 }}>{children}</View>}
    </View>
  );
}

export default function Estudo() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { data } = useLocalSearchParams<{ data: string }>();
  const [d, setD] = useState<Devocional | null>(null);
  const [dates, setDates] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const done = useDone();
  const { session } = useSession();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const today = todayNY();

  useEffect(() => {
    getDevocional(data).then(setD).catch(() => setErr("Não foi possível carregar o estudo."));
    getDevIndex().then((ix) => setDates(ix.map((x) => x.date))).catch(() => {});
  }, [data]);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  if (err) return <T style={{ padding: 24 }}>{err}</T>;
  if (!d) return <Loading />;

  const P = d.palavra;
  const heb = P.lingua === "hebraico";
  const isDone = done.includes(dayNum(d.date));
  const seq = streak(done, dates, today);
  const reading = { fontFamily: F.reading, fontSize: 19, lineHeight: 32, color: c.ink };
  const body = { fontFamily: F.sans, fontSize: 17, lineHeight: 27, color: c.ink };

  const steps: ReactNode[] = [
    <Section key="leitura" kicker={`1 · Leitura · ${d.leitura.minutos} min`} title={d.leitura.rotulo}>
      {d.leitura.texto.map(([v, t]) => (
        <Text key={v} style={[reading, { marginBottom: 10, color: v === d.leitura.foco ? c.ink : c.ink }]}>
          <Text style={{ fontFamily: F.sans, fontSize: 12, color: c.muted }}>{v}  </Text>
          <Text style={v === d.leitura.foco ? { backgroundColor: c.accentSoft } : undefined}>{t}</Text>
        </Text>
      ))}
      {d.leitura.segunda && (
        <View style={{ marginTop: 20 }}>
          <T kind="small" style={{ marginBottom: 8 }}>E no Novo Testamento: {d.leitura.segunda.rotulo}</T>
          {d.leitura.segunda.texto.map(([v, t]) => (
            <Text key={v} style={[reading, { marginBottom: 10 }]}>
              <Text style={{ fontFamily: F.sans, fontSize: 12, color: c.muted }}>{v}  </Text>
              {t}
            </Text>
          ))}
        </View>
      )}
      <View style={{ marginTop: 16 }}>
        <TextLink onPress={() => openSiteHref(d.leitura.href)}>Abrir no leitor e tocar nos versículos</TextLink>
      </View>
      <Sources items={d.leitura.fontes} />
    </Section>,

    <Section key="palavra" kicker={`2 · Uma palavra no original · ${P.minutos} min`} title={P.transliteracao}>
      <Text style={{ fontFamily: heb ? F.hebrew : F.greek, fontSize: 44, lineHeight: 64, color: c.ink, textAlign: heb ? "right" : "left" }}>{P.lema}</Text>
      <T kind="muted" style={{ marginTop: 4 }}>{P.lingua} · Strong {P.strong} · {P.ocorrencias} ocorrências</T>
      <T kind="muted" style={{ marginTop: 16 }}>
        Em {P.rotulo}: <Text style={{ fontFamily: heb ? F.hebrew : F.greek, color: c.ink }}>{P.forma}</Text> ({P.transliteracaoForma}, “{P.glosaInterlinear}”) · {P.morfologia.resumo}
      </T>
      {P.strongDef && <T kind="muted" style={{ marginTop: 8 }}>Strong: <Text style={{ fontStyle: "italic", color: c.ink }}>{P.strongDef}</Text></T>}
      <Text style={[body, { marginTop: 20 }]}>{P.sentido}</Text>
      <View style={{ marginTop: 10 }}><ReviewBadge /></View>
      <View style={{ marginTop: 16 }}>
        <TextLink onPress={() => openSiteHref(P.href)}>Estudo completo da palavra</TextLink>
      </View>
      <Sources items={P.fontes} />
    </Section>,

    <Section key="contexto" kicker={`3 · Contexto histórico · ${d.contexto.minutos} min`} title="O mundo do texto">
      {d.contexto.itens.map((it) => (
        <View key={it.rotulo} style={{ marginBottom: 18 }}>
          <T style={{ fontFamily: F.sansBold, fontSize: 15 }}>{it.rotulo}</T>
          <Text style={[body, { marginTop: 4 }]}>{it.texto}</Text>
        </View>
      ))}
      {d.contexto.epoca && <T kind="muted">Época: {d.contexto.epoca.nome}. {d.contexto.epoca.resumo}</T>}
      {d.contexto.lugares.length > 0 && <T kind="muted" style={{ marginTop: 4 }}>Lugares: {d.contexto.lugares.join(", ")}</T>}
      <View style={{ marginTop: 12 }}><ReviewBadge /></View>
      <View style={{ marginTop: 16 }}>
        <TextLink onPress={() => openSiteHref(d.contexto.href)}>Mapa e cronologia</TextLink>
      </View>
      <Sources items={d.contexto.fontes} />
    </Section>,

    <Section key="tradicao" kicker={`4 · A tradição reformada · ${d.tradicao.minutos} min`} title="O que a igreja leu aqui">
      {d.tradicao.comentarios.map((cm, k) => (
        <View key={k} style={{ marginBottom: 24 }}>
          <Text style={[reading, { fontSize: 18, lineHeight: 30 }]}>“{cm.pt}”</Text>
          <T kind="muted" style={{ marginTop: 8 }}>{cm.autor}, {cm.obra}</T>
          <Toggle label="Original em inglês"><T kind="small" style={{ fontStyle: "italic" }}>“{cm.original}”</T></Toggle>
          <TextLink onPress={() => openSiteHref(cm.href)}>Ler o comentário sobre {cm.rotulo}</TextLink>
        </View>
      ))}
      {d.tradicao.confissoes.map((cf, k) => (
        <View key={k} style={{ marginBottom: 24 }}>
          <Text style={body}>{cf.pt}</Text>
          <Pressable onPress={() => openSiteHref(cf.href)}>
            <T kind="muted" style={{ marginTop: 8, color: c.accent }}>{cf.documento} ({cf.ano}), {cf.secao}</T>
          </Pressable>
          <Toggle label="Original em inglês"><T kind="small" style={{ fontStyle: "italic" }}>{cf.pergunta ? `${cf.pergunta} ` : ""}{cf.original}</T></Toggle>
        </View>
      ))}
      <T kind="small">{d.tradicao.aviso}</T>
      <Sources items={d.tradicao.fontes} />
    </Section>,

    <Section key="devocional" kicker={`5 · Devocional · ${d.devocional.minutos} min`} title="Para hoje">
      <Text style={reading}>{d.devocional.aplicacao}</Text>
      <View style={{ marginTop: 10 }}><ReviewBadge /></View>
      <T kind="small" style={{ marginTop: 28, marginBottom: 8 }}>Para meditar</T>
      {d.devocional.perguntas.map((q, k) => (
        <Text key={k} style={[body, { marginBottom: 12 }]}>
          <Text style={{ color: c.accent, fontFamily: F.sansBold }}>{k + 1}.  </Text>
          {q}
        </Text>
      ))}
      <T kind="small" style={{ marginTop: 20, marginBottom: 8 }}>Oração</T>
      <Text style={[reading, { fontFamily: F.readingItalic }]}>{d.devocional.oracao}</Text>
      <Sources items={[`Apoia-se em: ${d.devocional.apoio.join("; ")}.`, "Texto do projeto, revisão pendente: só afirma o que as partes 1–4 sustentam."]} />
    </Section>,

    <View key="fim" style={{ alignItems: "flex-start" }}>
      <T kind="title" style={{ marginBottom: 12 }}>{isDone ? "Concluído" : "Terminou o estudo?"}</T>
      <T kind="muted">
        {seq > 0 ? `${seq} dia${seq > 1 ? "s" : ""} seguido${seq > 1 ? "s" : ""}. ` : ""}
        {session ? "Salvo na sua conta." : "Entre na sua conta para salvar em todos os aparelhos."}
      </T>
      <View style={{ marginTop: 24 }}>
        <Button title={isDone ? "Desmarcar" : "Marcar como concluído"} kind={isDone ? "ghost" : "primary"} onPress={() => setDone(d.date, !isDone)} />
      </View>
      <View style={{ marginTop: 40, gap: 14 }}>
        <TextLink onPress={() => router.navigate({ pathname: "/knox", params: { ref: d.leitura.rotulo } })}>Perguntar ao Knox sobre {d.leitura.rotulo}</TextLink>
        {d.musica && (
          // nunca toca sozinha: só abre o link oficial depois do toque
          <View>
            <TextLink onPress={() => WebBrowser.openBrowserAsync(d.musica!.url)}>Ouvir “{d.musica.titulo}”, {d.musica.artista}</TextLink>
            <T kind="small" style={{ marginTop: 4 }}>Link oficial: {d.musica.plataforma}. A letra não é reproduzida por direitos autorais.</T>
          </View>
        )}
      </View>
    </View>,
  ];

  const last = steps.length - 1;
  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: "", headerShadowVisible: false, headerStyle: { backgroundColor: c.bg } }} />
      {/* progresso: uma linha fina */}
      <View style={{ height: 2, backgroundColor: c.line }}>
        <View style={{ height: 2, width: `${((step + 1) / steps.length) * 100}%`, backgroundColor: c.accent }} />
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 28, paddingBottom: 32 }}>
        <Page>{steps[step]}</Page>
      </ScrollView>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, paddingTop: 10, paddingBottom: insets.bottom + 14 }}>
        {step > 0 ? <TextLink muted onPress={() => setStep(step - 1)}>Anterior</TextLink> : <View />}
        <T kind="small">{step + 1} de {steps.length}</T>
        {step < last ? <TextLink onPress={() => setStep(step + 1)}>Próximo</TextLink> : <TextLink onPress={() => router.back()}>Fechar</TextLink>}
      </View>
    </View>
  );
}
