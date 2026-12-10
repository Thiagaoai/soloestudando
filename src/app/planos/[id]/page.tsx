import { PlanView } from "@/components/Plans";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <PlanView id={id} />
    </main>
  );
}
