// Entrar com link mágico (mesmo Supabase do site). O link do e-mail abre o app em soloestudando://auth-callback.
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, TextInput, View } from "react-native";
import { Button, T } from "@/components/ui";
import { requestLoginLink, useSession } from "@/lib/supabase";
import { F, useColors } from "@/lib/theme";

export default function Entrar() {
  const c = useColors();
  const { session } = useSession();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const send = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr("Digite um e-mail válido.");
    setBusy(true);
    setErr(null);
    const e = await requestLoginLink(email.trim());
    setBusy(false);
    if (e) setErr(e);
    else setSent(true);
  };

  if (session)
    return (
      <View style={{ padding: 20, gap: 12 }}>
        <T>Você já entrou como {session.user.email}.</T>
        <Button title="Voltar" onPress={() => router.back()} />
      </View>
    );

  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 16, width: "100%", maxWidth: 640, alignSelf: "center" }} keyboardShouldPersistTaps="handled">
      <T kind="title">Entrar</T>
      <T kind="muted">Enviamos um link para o seu e-mail. Abra o link neste aparelho e o app entra sozinho, sem senha. É a mesma conta do site.</T>
      {sent ? (
        <View style={{ gap: 8 }}>
          <T style={{ fontFamily: F.sansBold }}>Link enviado para {email.trim()}.</T>
          <T kind="muted">Abra o e-mail neste aparelho e toque em “Entrar”. Não chegou? Veja o spam ou peça de novo em um minuto.</T>
          <Button kind="ghost" title="Usar outro e-mail" onPress={() => setSent(false)} />
        </View>
      ) : (
        <>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="seu@email.com"
            placeholderTextColor={c.muted}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            onSubmitEditing={send}
            style={{ fontFamily: F.sans, fontSize: 16, color: c.ink, borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 12 }}
          />
          {err && <T style={{ color: c.accent }}>{err}</T>}
          <Button title={busy ? "Enviando…" : "Receber link de entrada"} disabled={busy} onPress={send} />
        </>
      )}
    </ScrollView>
  );
}
