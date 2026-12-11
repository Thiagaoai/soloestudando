import { redirect } from "next/navigation";

// /notas virou a aba Notas de "Meu estudo"
export default function NotasPage() {
  redirect("/meu-estudo");
}
