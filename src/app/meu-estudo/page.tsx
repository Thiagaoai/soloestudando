import type { Metadata } from "next";
import { MyStudy, MyStudyFooter } from "@/components/MyStudy";

export const metadata: Metadata = { title: "Meu estudo" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="font-serif text-3xl font-semibold">Meu estudo</h1>
      <div className="mt-4">
        <MyStudy />
      </div>
      <MyStudyFooter />
    </main>
  );
}
