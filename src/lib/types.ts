export type ReadingStatus =
  | "WISH"
  | "UNREAD"
  | "READING"
  | "FINISHED"
  | "PAUSED"
  | "DROPPED";

export type OwnershipType =
  | "OWNED_PRINT"
  | "OWNED_EBOOK"
  | "BORROWED_LIBRARY"
  | "BORROWED_OTHER"
  | "NOT_OWNED";

export type NoteKind =
  | "学び"
  | "疑問"
  | "アイデア"
  | "要約"
  | "行動"
  | "その他";

export interface BookMetadata {
  id: string;
  volumeId?: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  publishedDate?: string;
  isbn10?: string;
  isbn13?: string;
  pageCount?: number;
  description?: string;
  coverUrl?: string;
  categories: string[];
  source: "google-books" | "manual" | "legacy";
}

export interface ReadingNote {
  id: string;
  body: string;
  page?: number;
  chapter?: string;
  kind: NoteKind;
  createdAt: string;
}

export interface ReadingQuote {
  id: string;
  body: string;
  page?: number;
  comment?: string;
  createdAt: string;
}

export interface ReadingRecord {
  id: string;
  book: BookMetadata;
  status: ReadingStatus;
  ownership: OwnershipType;
  rating?: number;
  startedAt?: string;
  finishedAt?: string;
  addedAt: string;
  updatedAt: string;
  isPublic: boolean;
  progress: number;
  reviewTitle: string;
  review: string;
  spoiler: boolean;
  notes: ReadingNote[];
  quotes: ReadingQuote[];
  tags: string[];
}

export interface UserProfile {
  displayName: string;
  username: string;
  bio: string;
}

export interface GoogleBookResult {
  volumeId: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  publishedDate?: string;
  isbn10?: string;
  isbn13?: string;
  pageCount?: number;
  description?: string;
  coverUrl?: string;
  categories: string[];
}

export const READING_STATUSES: { value: ReadingStatus; label: string }[] = [
  { value: "WISH", label: "読みたい" },
  { value: "UNREAD", label: "積読" },
  { value: "READING", label: "読書中" },
  { value: "FINISHED", label: "読了" },
  { value: "PAUSED", label: "中断" },
  { value: "DROPPED", label: "読むのをやめた" }
];

export const OWNERSHIP_TYPES: { value: OwnershipType; label: string }[] = [
  { value: "NOT_OWNED", label: "所有していない" },
  { value: "OWNED_PRINT", label: "紙の本を所有" },
  { value: "OWNED_EBOOK", label: "電子書籍を所有" },
  { value: "BORROWED_LIBRARY", label: "図書館で借りた" },
  { value: "BORROWED_OTHER", label: "人から借りた" }
];

export function statusLabel(status: ReadingStatus): string {
  return READING_STATUSES.find((item) => item.value === status)?.label ?? status;
}

export function ownershipLabel(ownership: OwnershipType): string {
  return OWNERSHIP_TYPES.find((item) => item.value === ownership)?.label ?? ownership;
}
