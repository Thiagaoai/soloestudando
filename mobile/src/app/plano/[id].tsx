import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { Button, Card, T, s } from "@/components/ui";
import { PLANS } from "@/data/plans";
import { openSiteHref } from "@/lib/links";
import { loadPlan, savePlan, useStoreEvent, type Progress } from "@/lib/store";
import { F, useColors } from "@/lib/theme";

const dayIndex = (start: string) => Math.floor((Date.now() - new Date(start).getTime()) / 86400000) + 1;

export default function Plano() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = PLANS.find((p) => p.id === id);
  const days = useMemo(() => plan?.build() || [], [plan]);
  const [prog, setProg] = useState<Progress | null>(null);
  const [all, setAll] = useState(false);
  const load = useCallback(() => {
    loadPlan(id).then(setProg);
  }, [id]);
  useEffect(load, [load]);
  useStoreEvent("plans", load);
  if (!plan) return <T style={{ padding: 20 }}>Plano não encontrado.</T>;

  const update = (p: Progress | null) => {
    setProg(p);
    savePlan(id, p);
  };
  const today = prog ? Math.min(dayIndex(prog.start), plan.dias) : 1;
  const toggle = (d: number) => prog && update({ ...prog, done: prog.done.includes(d) ? prog.done.filter((x) => x !== d) : [...prog.done, d] });
  const visible = all ? days : days.filter((d) => Math.abs(d.day - today) <= 3 || (prog && !prog.done.includes(d.day) && d.day < today));

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 24, gap: 10, paddingBottom: 40, width: "100%", maxWidth: 640, alignSelf: "center" }}>
      <Stack.Screen options={{ title: plan.nome }} />
      <T kind="title">{plan.nome}</T>
      <T kind="muted">{plan.descricao}</T>
      {!prog ? (
        <View style={{ alignSelf: "flex-start" }}>
          <Button title="Começar hoje" onPress={() => update({ start: new Date().toISOString().slice(0, 10), done: [] })} />
        </View>
      ) : (
        <Card>
          <T kind="muted">
            Iniciado em {new Date(prog.start).toLocaleDateString("pt-BR")} · hoje é o dia <T style={{ fontFamily: F.sansBold }}>{today}</T> · {prog.done.length} de {plan.dias} concluídos
          </T>
          <View style={{ height: 6, backgroundColor: c.accentSoft, borderRadius: 3, marginTop: 8, overflow: "hidden" }}>
            <View style={{ height: 6, width: `${(prog.done.length / plan.dias) * 100}%`, backgroundColor: c.accent }} />
          </View>
          <Pressable onPress={() => Alert.alert("Reiniciar o plano?", "", [{ text: "Cancelar" }, { text: "Reiniciar", style: "destructive", onPress: () => update(null) }])}>
            <T kind="small" style={{ marginTop: 8, textDecorationLine: "underline" }}>Reiniciar</T>
          </Pressable>
        </Card>
      )}
      {visible.map((d) => {
        const ok = !!prog?.done.includes(d.day);
        return (
          <View key={d.day} style={[s.row, { alignItems: "flex-start", gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line }]}>
            <Pressable
              disabled={!prog}
              onPress={() => toggle(d.day)}
              accessibilityLabel={`Dia ${d.day} concluído`}
              style={{ width: 20, height: 20, borderRadius: 3, marginTop: 2, borderWidth: 2, borderColor: prog ? c.accent : c.line, backgroundColor: ok ? c.accent : "transparent", alignItems: "center", justifyContent: "center" }}
            >
              
            </Pressable>
            <View style={{ flex: 1 }}>
              <T kind="small">Dia {d.day}{d.day === today && prog ? " · hoje" : ""}</T>
              <View style={s.wrap}>
                {d.readings.map((r) => (
                  <Pressable key={r.label} onPress={() => openSiteHref(r.href)}>
                    <T style={{ color: c.accent, fontFamily: F.sansMed, fontSize: 15 }}>{r.label}</T>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        );
      })}
      <Pressable onPress={() => setAll(!all)}>
        <T style={{ color: c.accent, fontFamily: F.sansBold }}>{all ? "Mostrar só os próximos dias" : `Mostrar todos os ${plan.dias} dias`}</T>
      </Pressable>
    </ScrollView>
  );
}
