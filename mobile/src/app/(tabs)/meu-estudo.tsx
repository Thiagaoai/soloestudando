// Meu estudo: planos, notas e destaques; conta e lembrete das 7h no fim. Sem caixas nem ícones.
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Chip, Page, T, TextLink } from "@/components/ui";
import { PLANS } from "@/data/plans";
import { BOOK_BY_ID } from "@/lib/books";
import { reminderEnabled, setReminder } from "@/lib/notify";
import { allPlans, listNotes, useHighlights, useStoreEvent, type Note, type Progress } from "@/lib/store";
import { supabase, useSession } from "@/lib/supabase";
import { F, HL_COLORS, useColors } from "@/lib/theme";

function refLabel(ref: string) {
  const [b, ch, v] = ref.split(".");
  const book = BOOK_BY_ID[b];
  return `${book ? book.pt : b} ${ch}${v ? `:${v}` : ""}`;
}
function openRef(ref: string) {
  const [b, ch, v] = ref.split(".");
  const book = BOOK_BY_ID[b];
  if (book) router.push({ pathname: "/ler/[livro]/[cap]", params: { livro: book.slug, cap: ch, v: (v || "").split("-")[0] } });
}

export default function MeuEstudo() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const [tab, setTab] = useState<"planos" | "notas" | "destaques">("planos");
  const [notes, setNotes] = useState<Note[]>([]);
  const [plans, setPlans] = useState<Record<string, Progress>>({});
  const [remind, setRemind] = useState(false);
  const hl = useHighlights();

  const load = useCallback(() => {
    listNotes().then(setNotes);
    allPlans().then(setPlans);
  }, []);
  useEffect(load, [load, session]);
  useStoreEvent("notes", load);
  useStoreEvent("plans", load);
  useEffect(() => {
    reminderEnabled().then(setRemind);
  }, []);

  const toggleRemind = async (on: boolean) => {
    setRemind(on);
    const err = await setReminder(on);
    if (err) {
      setRemind(false);
      Alert.alert("Lembrete", err);
    }
  };

  const hlList = Object.entries(hl).sort(([a], [b]) => a.localeCompare(b));
  const row = { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line };
  const empty = (msg: string) => <T kind="muted" style={{ marginTop: 12 }}>{msg}</T>;

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: insets.top + 48, paddingBottom: 48 }}>
      <Page>
        <T kind="title">Meu estudo</T>

        <View style={{ flexDirection: "row", gap: 20, marginTop: 20, marginBottom: 4 }}>
          <Chip active={tab === "planos"} onPress={() => setTab("planos")}>Planos</Chip>
          <Chip active={tab === "notas"} onPress={() => setTab("notas")}>Notas {notes.length || ""}</Chip>
          <Chip active={tab === "destaques"} onPress={() => setTab("destaques")}>Destaques {hlList.length || ""}</Chip>
        </View>

        {tab === "planos" &&
          PLANS.map((p) => {
            const g = plans[p.id];
            return (
              <Pressable key={p.id} onPress={() => router.push({ pathname: "/plano/[id]", params: { id: p.id } })} style={row}>
                <Text style={{ fontFamily: F.sansMed, fontSize: 17, color: c.ink }}>{p.nome}</Text>
                <T kind="small" style={{ marginTop: 2, color: g ? c.accent : c.muted }}>
                  {g ? `${g.done.length} de ${p.dias} dias` : `${p.dias} dias`}
                </T>
              </Pressable>
            );
          })}

        {tab === "notas" &&
          (notes.length
            ? notes.map((n) => (
                <Pressable key={n.id} onPress={() => openRef(n.ref)} style={row}>
                  <T kind="small">{refLabel(n.ref)}</T>
                  <T style={{ marginTop: 4 }}>{n.text}</T>
                </Pressable>
              ))
            : empty("Nenhuma nota ainda. Na leitura, toque num versículo para escrever."))}

        {tab === "destaques" &&
          (hlList.length
            ? hlList.map(([ref, color]) => (
                <Pressable key={ref} onPress={() => openRef(ref)} style={[row, { flexDirection: "row", alignItems: "center", gap: 12 }]}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: HL_COLORS[color] || color }} />
                  <Text style={{ fontFamily: F.sans, color: c.ink, fontSize: 17 }}>{refLabel(ref)}</Text>
                </Pressable>
              ))
            : empty("Nenhum destaque ainda. Na leitura, toque num versículo e escolha uma cor."))}

        <View style={{ marginTop: 48, gap: 6 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flex: 1, paddingRight: 16 }}>
              <T>Lembrete às 7h</T>
              <T kind="small">O Estudo do dia, todas as manhãs.</T>
            </View>
            <Switch value={remind} onValueChange={toggleRemind} trackColor={{ true: c.accent, false: c.line }} thumbColor={remind ? c.bg : c.muted} />
          </View>
          <View style={{ marginTop: 24 }}>
            {session ? (
              <>
                <T kind="small">Conta</T>
                <T>{session.user.email}</T>
                <View style={{ marginTop: 6 }}>
                  <TextLink muted onPress={() => supabase.auth.signOut()}>Sair</TextLink>
                </View>
              </>
            ) : (
              <>
                <T kind="small">Sem conta, tudo fica só neste aparelho.</T>
                <View style={{ marginTop: 6 }}>
                  <TextLink onPress={() => router.push("/entrar")}>Entrar para sincronizar com o site</TextLink>
                </View>
              </>
            )}
          </View>
        </View>
      </Page>
    </ScrollView>
  );
}
