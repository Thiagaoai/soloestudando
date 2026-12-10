import { LexiconPage } from "@/components/LexiconPage";

export default async function Page({ params }: { params: Promise<{ strong: string }> }) {
  const { strong } = await params;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <LexiconPage strong={decodeURIComponent(strong).toUpperCase()} />
    </main>
  );
}
