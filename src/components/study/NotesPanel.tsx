"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { formatPassage, passageHref, type Passage, BOOK_BY_ID } from "@/lib/books";
import { SavedWhere } from "./VerseActions";
import { deleteNote, listNotes, refKey, saveNote, storageMode, type Note } from "@/lib/notes";

export function NotesPanel({ passage }: { passage: Passage }) {
  const { book, chapter, vStart, vEnd } = passage;
  const key = refKey(book.id, chapter, vStart, vEnd);
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [mode, setMode] = useState<"supabase" | "local">("local");
  const [saved, setSaved] = useState(false);

  const load = useCallback(() => listNotes({ book: book.id, chapter }).then(setNotes), [book.id, chapter]);
  useEffect(() => {
    load();
    storageMode().then(setMode);
    const h = () => load();
    window.addEventListener("br-notes", h);
    return () => window.removeEventListener("br-notes", h);
  }, [load]);

  useEffect(() => {
    const existing = notes.find((n) => n.ref === key);
    setEditing(existing?.id || null);
    setDraft(existing?.text || "");
  }, [key, notes]);

  async function save() {
    if (!draft.trim()) return;
    await saveNote({ id: editing || undefined, ref: key, book: book.id, chapter, v_start: vStart ?? null, v_end: vEnd ?? vStart ?? null, text: draft });
    setSaved(true);
    setTimeout(() => setSaved(false), 5000);
    load();
  }

  const others = notes.filter((n) => n.ref !== key);
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">
          Nota sobre {formatPassage(passage)}
        </label>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={7}
          placeholder="Observações, aplicação, perguntas, esboço de sermão…"
          className="w-full rounded-lg border border-line bg-bg p-2 font-reading !text-[0.95rem] outline-none focus:ring-2 focus:ring-accent/30"
        />
        <div className="mt-1 flex items-center gap-2">
          <button onClick={save} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-bg hover:opacity-90">
            Salvar
          </button>
          {editing && (
            <button
              onClick={async () => {
                await deleteNote(editing);
                setDraft("");
                load();
              }}
              className="rounded border border-line px-3 py-1 text-sm text-muted hover:bg-accent-soft"
            >
              Excluir
            </button>
          )}
          <Link href="/meu-estudo" className="ml-auto text-xs text-muted underline">
            todas as notas
          </Link>
        </div>
        <p className="mt-1 text-xs text-muted">
          {saved ? <SavedWhere what="Nota salva" /> : mode === "supabase" ? "Suas notas ficam na sua conta." : <SavedWhere what="As notas ficam" />}
        </p>
      </div>
      {others.length > 0 && (
        <div>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Outras notas neste capítulo</h3>
          <ul className="space-y-2">
            {others.map((n) => {
              const p: Passage = { book: BOOK_BY_ID[n.book], chapter: n.chapter, vStart: n.v_start ?? undefined, vEnd: n.v_end ?? undefined };
              return (
                <li key={n.id} className="rounded border border-line p-2 text-sm">
                  <Link href={passageHref(p)} className="text-xs font-semibold text-accent hover:underline">
                    {formatPassage(p)}
                  </Link>
                  <p className="whitespace-pre-wrap">{n.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
