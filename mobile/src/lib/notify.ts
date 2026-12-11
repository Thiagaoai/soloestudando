// Lembrete diário às 7h com o Estudo do dia (notificação local, sem servidor de push).
// Agenda um aviso por data publicada (título e passagem do próprio índice), até 30 dias à frente.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";
import { getDevIndex, todayNY } from "./devocional";

const KEY = "se-lembrete-7h";
const HOUR = 7;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export async function reminderEnabled() {
  return (await AsyncStorage.getItem(KEY)) === "1";
}

export async function setReminder(on: boolean): Promise<string | null> {
  if (Platform.OS === "web") return "Lembretes só no app instalado.";
  if (on) {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("estudo-do-dia", { name: "Estudo do dia", importance: AndroidImportance.DEFAULT });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") status = (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: false, allowBadge: false } })).status;
    if (status !== "granted") return "Permita as notificações do Solo Estudando nos ajustes do aparelho.";
  }
  await AsyncStorage.setItem(KEY, on ? "1" : "0");
  await scheduleReminders();
  return null;
}

/** refaz a agenda (chamado ao abrir o app e ao ligar/desligar) */
export async function scheduleReminders() {
  if (Platform.OS === "web") return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!(await reminderEnabled())) return;
  const index = await getDevIndex().catch(() => []);
  const today = todayNY();
  const now = Date.now();
  for (const d of index.filter((x) => x.date >= today).slice(0, 30)) {
    const [y, m, day] = d.date.split("-").map(Number);
    const when = new Date(y, m - 1, day, HOUR, 0, 0);
    if (when.getTime() <= now) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: `Estudo do dia: ${d.titulo}`, body: `${d.rotulo} · ${d.serie}`, data: { url: `/estudo/${d.date}` } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: "estudo-do-dia" },
    });
  }
}
