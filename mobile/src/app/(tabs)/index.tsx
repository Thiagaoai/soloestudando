// Hoje: só a passagem do dia, o botão para estudar e um índice discreto dos recursos.
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Loading, Page, T, TextLink } from "@/components/ui";
import { dayNum, fmtDate, getDevIndex, getDevocional, pickDate, todayNY, useDone, type Devocional } from "@/lib/devocional";
import { F, useColors } from "@/lib/theme";

const SITE_LINKS: [string, string][] = [
  ["Biblioteca", "/biblioteca"],
  ["Confissões", "/confissoes"],
  ["Mapas", "/lugares"],
  ["Linha do tempo", "/linha-do-tempo"],
  ["Pessoas", "/pessoas"],
  ["Temas", "/temas"],
  ["Busca", "/busca"],
  ["Fontes", "/fontes"],
];

export default function Hoje() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ date?: string }>();
  const [d, setD] = useState<Devocional | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const done = useDone();
  const today = todayNY();

  useEffect(() => {
    getDevIndex()
      .then((ix) => {
        const date = params.date && ix.some((x) => x.date === params.date) ? params.date : pickDate(ix, today);
        if (!date) throw new Error();
        return getDevocional(date);
      })
      .then(setD)
      .catch(() => setErr("Sem conexão. Abra de novo quando estiver on-line."));
  }, [params.date, today]);

  const focus = d?.leitura.texto.find(([v]) => v === d.leitura.foco) || d?.leitura.texto[0];
  const isDone = d ? done.includes(dayNum(d.date)) : false;
  const resource = (label: string, onPress: () => void) => (
    <View key={label} style={{ width: "50%", paddingVertical: 7 }}>
      <TextLink muted onPress={onPress}>{label}</TextLink>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 28, paddingBottom: 48 }}>
      <Page>
        {/* marca: só o nome escrito, sem desenho */}
        <T accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 19, lineHeight: 26, letterSpacing: 0.2 }}>Solo Estudando</T>
        {err && <T kind="muted" style={{ marginTop: 24 }}>{err}</T>}
        {!d && !err && <Loading />}
        {d && (
          <>
            <T kind="small" style={{ marginTop: 24, letterSpacing: 0.3 }}>
              {d.date === today ? "Hoje" : "Próximo estudo"} · {fmtDate(d.date, true).replace(/ de \d{4}$/, "")}
            </T>
            <T kind="title" style={{ marginTop: 6, fontSize: 32, lineHeight: 42 }}>{d.titulo}</T>

            {focus && (
              <Text style={{ fontFamily: F.reading, fontSize: 21, lineHeight: 34, color: c.ink, marginTop: 24 }}>
                {focus[1]}
              </Text>
            )}
            <T kind="muted" style={{ marginTop: 8 }}>
              {d.leitura.rotulo.split(":")[0]}:{focus?.[0]} · Bíblia Livre
            </T>

            <View style={{ marginTop: 32, alignSelf: "flex-start" }}>
              <Button
                title={isDone ? "Estudo concluído · rever" : `Estudar  ·  ${d.minutos} min`}
                kind={isDone ? "ghost" : "primary"}
                onPress={() => router.push({ pathname: "/estudo/[data]", params: { data: d.date } })}
              />
            </View>
          </>
        )}

        <View style={{ marginTop: 56 }}>
          <T kind="small" style={{ marginBottom: 6 }}>Recursos</T>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {resource("Ler a Bíblia", () => router.navigate("/biblia"))}
            {resource("Perguntar ao Knox", () => router.navigate("/knox"))}
            {resource("Planos de leitura", () => router.navigate("/meu-estudo"))}
            {resource("Todos os estudos", () => router.push("/estudos"))}
            {SITE_LINKS.map(([label, path]) => resource(label, () => router.push({ pathname: "/site", params: { path, title: label } })))}
          </View>
        </View>
      </Page>
    </ScrollView>
  );
}
