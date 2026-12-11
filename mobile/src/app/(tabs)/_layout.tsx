// Barra de baixo só com texto: quatro destinos, sem ícones.
import { Tabs } from "expo-router/tabs";
import { F, useColors } from "@/lib/theme";

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarIcon: () => null,
        tabBarIconStyle: { display: "none" },
        tabBarStyle: { backgroundColor: c.bg, borderTopWidth: 0, elevation: 0, shadowOpacity: 0, height: 64 },
        tabBarItemStyle: { justifyContent: "center" },
        tabBarLabelStyle: { fontFamily: F.sansMed, fontSize: 14 },
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Hoje" }} />
      <Tabs.Screen name="biblia" options={{ title: "Bíblia" }} />
      <Tabs.Screen name="knox" options={{ title: "Knox" }} />
      <Tabs.Screen name="meu-estudo" options={{ title: "Meu estudo" }} />
    </Tabs>
  );
}
