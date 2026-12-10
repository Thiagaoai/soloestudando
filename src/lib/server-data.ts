import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ConfDoc, ConfDocMeta } from "./data";

const DATA = path.join(process.cwd(), "public/data");

export function readConfDocs(): ConfDocMeta[] {
  return JSON.parse(fs.readFileSync(path.join(DATA, "conf/docs.json"), "utf8"));
}
export function readConfDoc(id: string): ConfDoc | null {
  const f = path.join(DATA, `conf/doc/${id}.json`);
  if (!/^[a-z0-9]+$/.test(id) || !fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, "utf8"));
}

export function readChapterText(ver: string, book: string, ch: number): string[] {
  const f = path.join(DATA, `text/${ver}/${book}/${ch}.json`);
  try {
    return JSON.parse(fs.readFileSync(f, "utf8"));
  } catch {
    return [];
  }
}
