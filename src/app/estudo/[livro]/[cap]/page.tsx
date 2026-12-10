import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BOOK_BY_SLUG, BOOK_BY_ID, findBook } from "@/lib/books";
import { StudyView } from "@/components/study/StudyView";

type Props = {
  params: Promise<{ livro: string; cap: string }>;
  searchParams: Promise<{ v?: string }>;
};

function resolve(livro: string) {
  return BOOK_BY_SLUG[livro] || BOOK_BY_ID[livro] || findBook(decodeURIComponent(livro));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { livro, cap } = await params;
  const { v } = await searchParams;
  const book = resolve(livro);
  if (!book) return {};
  return { title: `${book.pt} ${cap}${v ? ":" + v : ""}` };
}

export default async function Page({ params, searchParams }: Props) {
  const { livro, cap } = await params;
  const { v } = await searchParams;
  const book = resolve(livro);
  const chapter = parseInt(cap, 10);
  if (!book || !chapter || chapter < 1 || chapter > book.chapters) notFound();
  let vStart: number | undefined;
  let vEnd: number | undefined;
  if (v) {
    const m = v.match(/^(\d+)(?:-(\d+))?$/);
    if (m) {
      vStart = +m[1];
      vEnd = m[2] ? +m[2] : vStart;
      const max = book.verses[chapter - 1];
      if (vStart > max) vStart = vEnd = undefined;
      else vEnd = Math.min(Math.max(vEnd!, vStart), max);
    }
  }
  return <StudyView bookId={book.id} chapter={chapter} vStart={vStart} vEnd={vEnd} />;
}
