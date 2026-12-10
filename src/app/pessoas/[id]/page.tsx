import { PersonDetail } from "@/components/meta/PeopleBrowser";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PersonDetail id={decodeURIComponent(id)} />
    </main>
  );
}
