import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DevotionalView } from "@/components/DevotionalView";
import { DEV_INDEX, fmtDate, type Devocional } from "@/lib/devocional-data";

// Um estudo por data, gerado no build a partir de public/data/devocional/AAAA-MM-DD.json.
type Props = { params: Promise<{ data: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return DEV_INDEX.map((d) => ({ data: d.date }));
}

function read(data: string): Devocional | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return null;
  const f = path.join(process.cwd(), "public/data/devocional", `${data}.json`);
  if (!fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, "utf8"));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data } = await params;
  const d = read(data);
  if (!d) return {};
  return { title: `${d.titulo} — Estudo do dia`, description: `${fmtDate(d.date)} · ${d.leitura.rotulo}. ${d.tema}` };
}

export default async function Page({ params }: Props) {
  const { data } = await params;
  const d = read(data);
  if (!d) notFound();
  return <DevotionalView d={d} />;
}
