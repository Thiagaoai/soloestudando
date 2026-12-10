import { PlaceDetail } from "@/components/meta/PlacesBrowser";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <PlaceDetail id={decodeURIComponent(id)} />
    </main>
  );
}
