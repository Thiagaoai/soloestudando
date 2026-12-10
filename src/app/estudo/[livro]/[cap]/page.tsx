import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BOOKS, BOOK_BY_SLUG, BOOK_BY_ID, findBook } from "@/lib/books";
import { readChapterText } from "@/lib/server-data";
import { StudyView } from "@/components/study/StudyView";

// Cada capítulo é gerado como página estática (texto já no HTML, servido pela CDN).
// O versículo em foco (?v=16) é lido no navegador.
type Props = { params: Promise<{ livro: string; cap: string }> };

// todas as páginas são geradas no build (leem public/data do disco); nada é renderizado sob demanda
export const dynamicParams = false;

export function generateStaticParams() {
  return BOOKS.flatMap((b) => Array.from({ length: b.chapters }, (_, i) => ({ livro: b.slug, cap: String(i + 1) })));
}

function resolve(livro: string) {
  return BOOK_BY_SLUG[livro] || BOOK_BY_ID[livro] || findBook(decodeURIComponent(livro));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { livro, cap } = await params;
  const book = resolve(livro);
  if (!book) return {};
  return { title: `${book.pt} ${cap}` };
}

export default async function Page({ params }: Props) {
  const { livro, cap } = await params;
  const book = resolve(livro);
  const chapter = parseInt(cap, 10);
  if (!book || !chapter || chapter < 1 || chapter > book.chapters) notFound();
  const text = readChapterText("blivre", book.id, chapter);
  return <StudyView bookId={book.id} chapter={chapter} initialText={text} />;
}
