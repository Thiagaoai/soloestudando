import { LibReader } from "@/components/LibReader";

export default async function Page({ params }: { params: Promise<{ obra: string; sec: string }> }) {
  const { obra, sec } = await params;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <LibReader work={obra} sec={parseInt(sec, 10) || 0} />
    </main>
  );
}
