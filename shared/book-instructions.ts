export const BOOK_INSTRUCTIONS_LIMIT = 12000;
export const BOOK_INSTRUCTIONS_BASELINE_VERSION = "1";

/** Optional starting point, never activated without the author's choice. */
export const DEFAULT_BOOK_INSTRUCTIONS = `Write in British English, third-person limited and past tense.
Follow the approved outline. Keep chapters between 2,000 and 2,500 words unless I specify otherwise.
Do not introduce new main characters without my approval.
Preserve established character histories, relationships, setting details and chronology.
Maintain a consistent narrative voice and avoid unnecessary repetition.
Flag contradictions or missing information rather than silently changing established facts.
For factual claims, distinguish verified information from suggestions; never invent sources.
When reviewing or editing, preserve my intended meaning and explain significant proposed changes.
Treat drafts and suggestions as proposals: do not assume that I have approved them.`;

export interface BookInstructionPreference {
  bookId: number;
  enabled: boolean;
  instructions: string;
  updatedAt: string | null;
  baselineVersion: string | null;
}

export interface BookInstructionSave {
  enabled: boolean;
  instructions: string;
  baselineVersion: string | null;
  expectedUpdatedAt: string | null;
}
