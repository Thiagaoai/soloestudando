import { redirect } from "next/navigation";
import { connection } from "next/server";
import { DEV_INDEX } from "@/lib/devocional-data";

// /estudo-do-dia abre o estudo da data de hoje no fuso de Nova York (link do evento diário das 7h no Google Agenda).
// Sem estudo para hoje, vai para a lista.
export default async function Page() {
  await connection(); // depende da data: renderiza a cada pedido, nunca no build
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  if (DEV_INDEX.some((d) => d.date === today)) redirect(`/estudo-do-dia/${today}`);
  redirect("/estudo-do-dia/lista");
}
