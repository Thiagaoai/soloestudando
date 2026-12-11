import type { Metadata } from "next";
import { SignIn } from "@/components/SignIn";

export const metadata: Metadata = { title: "Entrar" };

export default function Page() {
  return (
    <main className="mx-auto max-w-md px-4 py-8">
      <SignIn />
    </main>
  );
}
