import { notFound } from "next/navigation";
import { LibReader } from "@/components/LibReader";
import works from "@/data/library-works.json";

export default async function Page({ params }: { params: Promise<{ obra: string; sec: string }> }) {
  const { obra, sec } = await params;
  // obra fora do acervo (ex.: removida por direitos autorais) → 404
  if (!(works as { id: string }[]).some((w) => w.id === obra)) notFound();
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <LibReader work={obra} sec={parseInt(sec, 10) || 0} />
    </main>
  );
}
