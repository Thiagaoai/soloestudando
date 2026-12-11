import { AT } from "./at";
import { NT } from "./nt";
import type { BookContext } from "./types";
export { EPISODES, episodesFor } from "./episodes";
export type { BookContext, Episode } from "./types";

export const BOOK_CONTEXT: Record<string, BookContext> = { ...AT, ...NT };
