import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { Loading, T } from "@/components/ui";
import { dayNum, fmtDate, getDevIndex, todayNY, useDone, type DevIndexItem } from "@/lib/devocional";
import { F, useColors } from "@/lib/theme";

export default function Estudos() {
  const c = useColors();
  const [ix, setIx] = useState<DevIndexItem[] | null>(null);
  const done = useDone();
  const today = todayNY();
  useEffect(() => {
    getDevIndex().then(setIx).catch(() => setIx([]));
  }, []);
  if (!ix) return <Loading />;
  return (
    <FlatList
      data={ix}
      keyExtractor={(x) => x.date}
      contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40, width: "100%", maxWidth: 640, alignSelf: "center" }}
      renderItem={({ item }) => (
        <Pressable onPress={() => router.push({ pathname: "/estudo/[data]", params: { data: item.date } })}>
          <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line }}>
            <T kind="small">
              {fmtDate(item.date)}
              {item.date === today ? " · hoje" : ""}
              {done.includes(dayNum(item.date)) ? " · concluído" : ""}
            </T>
            <T style={{ fontFamily: F.displaySemi, fontSize: 17 }}>{item.titulo}</T>
            <T kind="muted">{item.rotulo} · {item.serie}</T>
          </View>
        </Pressable>
      )}
    />
  );
}
