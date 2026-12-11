// Visual tipográfico: papel claro, tinta escura e um único tom de destaque contido (modo escuro no mesmo espírito).
import { useColorScheme } from "react-native";

export const LIGHT = {
  bg: "#faf8f4",
  panel: "#ffffff",
  ink: "#16202e",
  muted: "#5d6878",
  line: "#e6e1d8",
  accent: "#8e3a22",
  accentSoft: "#f3e9e3",
  gold: "#b7790f",
  hl: "#f1e7d4",
  navy: "#16223a",
  ember: "#e2552b",
};
export type Palette = typeof LIGHT;
export const DARK: Palette = {
  bg: "#121314",
  panel: "#1a1b1d",
  ink: "#ebe8e2",
  muted: "#9d9990",
  line: "#2c2d30",
  accent: "#d79a7c",
  accentSoft: "#241d1b",
  gold: "#e8b65a",
  hl: "#2f2a20",
  navy: "#0b101a",
  ember: "#ff8a5c",
};

export function useColors(): Palette {
  return useColorScheme() === "dark" ? DARK : LIGHT;
}

/** famílias carregadas em _layout.tsx (Google Fonts, as mesmas do site) */
export const F = {
  sans: "Inter_400Regular",
  sansMed: "Inter_500Medium",
  sansBold: "Inter_600SemiBold",
  // títulos na mesma serifada clássica do texto bíblico
  display: "Literata_600SemiBold",
  displaySemi: "Literata_500Medium",
  displayReg: "Literata_400Regular",
  reading: "Literata_400Regular",
  readingItalic: "Literata_400Regular_Italic",
  greek: "NotoSerif_400Regular",
  hebrew: "NotoSerifHebrew_400Regular",
};

/** cores dos destaques (iguais às do site) */
export const HL_COLORS: Record<string, string> = {
  amarelo: "#fde68a",
  verde: "#bbf7d0",
  azul: "#bfdbfe",
  rosa: "#fbcfe8",
  laranja: "#fed7aa",
};
