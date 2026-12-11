import { useColorScheme } from "react-native";

export const LIGHT = {
  bg: "#faf9f6",
  panel: "#ffffff",
  ink: "#1b2728",
  muted: "#526260",
  line: "#d9e0dc",
  accent: "#255c4e",
  accentSoft: "#e4eee8",
};
export type Palette = typeof LIGHT;
export const DARK: Palette = {
  bg: "#101b28",
  panel: "#192939",
  ink: "#edefed",
  muted: "#a5b7bd",
  line: "#344958",
  accent: "#85d6b7",
  accentSoft: "#203a40",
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
