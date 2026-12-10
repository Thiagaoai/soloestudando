import type { Metadata } from "next";
import { Suspense } from "react";
import { PrintStudy } from "@/components/PrintStudy";

export const metadata: Metadata = { title: "Exportar estudo" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 print:max-w-none print:p-0">
      <Suspense>
        <PrintStudy />
      </Suspense>
    </main>
  );
}
