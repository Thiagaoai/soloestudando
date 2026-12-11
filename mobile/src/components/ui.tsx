// Peças visuais do Solo Estudando (mesmas cores e fontes do site).
import { useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from "react-native";
import { F, useColors } from "@/lib/theme";

export function T({ style, kind = "body", ...p }: TextProps & { kind?: "body" | "muted" | "small" | "title" | "h2" | "reading" | "label" }) {
  const c = useColors();
  const base = {
    body: { fontFamily: F.sans, fontSize: 16, lineHeight: 23, color: c.ink },
    muted: { fontFamily: F.sans, fontSize: 14, lineHeight: 20, color: c.muted },
    small: { fontFamily: F.sans, fontSize: 12, lineHeight: 17, color: c.muted },
    title: { fontFamily: F.display, fontSize: 28, lineHeight: 38, color: c.ink, letterSpacing: -0.3 },
    h2: { fontFamily: F.display, fontSize: 20, lineHeight: 28, color: c.ink },
    reading: { fontFamily: F.reading, fontSize: 18, lineHeight: 31, color: c.ink },
    label: { fontFamily: F.sansBold, fontSize: 12, lineHeight: 16, color: c.muted, letterSpacing: 1.2, textTransform: "uppercase" as const },
  }[kind];
  return <Text {...p} style={[base, style]} />;
}

/** bloco sem borda nem sombra: só espaço em volta (estilo minimalista) */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ paddingVertical: 4 }, style]}>{children}</View>;
}

/** largura de leitura confortável no tablet e no computador */
export function Page({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ width: "100%", maxWidth: 640, alignSelf: "center" }, style]}>{children}</View>;
}

/** link de texto simples (sem ícone nem borda) */
export function TextLink({ children, onPress, muted }: { children: ReactNode; onPress: () => void; muted?: boolean }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="link">
      <Text style={{ fontFamily: F.sansMed, fontSize: 15, lineHeight: 22, color: muted ? c.muted : c.accent }}>{children}</Text>
    </Pressable>
  );
}

export function Button({ title, onPress, kind = "primary", disabled, icon }: { title: string; onPress: () => void; kind?: "primary" | "outline" | "ghost"; disabled?: boolean; icon?: ReactNode }) {
  const c = useColors();
  const bg = kind === "primary" ? c.accent : "transparent";
  const fg = kind === "primary" ? "#fff" : c.accent;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: bg,
        borderColor: c.accent,
        borderWidth: kind === "outline" ? 1.5 : 0,
        borderRadius: 6,
        paddingVertical: kind === "ghost" ? 6 : 12,
        paddingHorizontal: kind === "ghost" ? 0 : 20,
        opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
      })}
    >
      {icon}
      <Text style={{ color: fg, fontFamily: F.sansBold, fontSize: 15 }}>{title}</Text>
    </Pressable>
  );
}

/** opção de texto: a ativa fica na cor de destaque, sem caixa */
export function Chip({ children, active, onPress }: { children: ReactNode; active?: boolean; onPress?: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} hitSlop={8} style={{ paddingVertical: 4 }}>
      <Text style={{ fontFamily: active ? F.sansBold : F.sans, fontSize: 15, color: active ? c.accent : c.muted }}>{children}</Text>
    </Pressable>
  );
}

export function Loading({ label = "Carregando…" }: { label?: string }) {
  const c = useColors();
  return (
    <View style={{ padding: 32, alignItems: "center", gap: 10 }}>
      <ActivityIndicator color={c.accent} />
      <T kind="muted">{label}</T>
    </View>
  );
}

/** Fontes recolhíveis (créditos visíveis em todas as partes) */
export function Sources({ items }: { items: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ marginTop: 16 }}>
      <Pressable onPress={() => setOpen(!open)}>
        <T kind="small" style={{ fontFamily: F.sansMed }}>
          {open ? "Ocultar fontes" : "Fontes"}
        </T>
      </Pressable>
      {open && items.map((f) => <T key={f} kind="small" style={{ marginTop: 4 }}>{f}</T>)}
    </View>
  );
}

/** Selo para textos escritos pelo projeto que ainda não passaram por revisão teológica (igual ao site). */
export function ReviewBadge() {
  const c = useColors();
  return (
    <View style={{ alignSelf: "flex-start" }}>
      <Text style={{ fontFamily: F.sans, fontSize: 12, color: c.muted, fontStyle: "italic" }}>Texto do projeto, revisão pendente.</Text>
    </View>
  );
}

/** Knox: só o nome com um monograma tipográfico discreto (sem mascote) */
export function KnoxMark({ size = 28 }: { size?: number }) {
  const c = useColors();
  return (
    <View style={{ width: size, height: size, borderRadius: 4, borderWidth: 1, borderColor: c.ink, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontFamily: F.display, fontSize: size * 0.56, lineHeight: size * 0.75, color: c.ink }}>K</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
