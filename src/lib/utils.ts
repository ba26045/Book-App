import type { BookMetadata, GoogleBookResult } from "@/lib/types";

export function createId(): string {
  return crypto.randomUUID();
}

export function bookFromGoogleResult(book: GoogleBookResult): BookMetadata {
  return {
    id: `google-${book.volumeId}`,
    volumeId: book.volumeId,
    title: book.title,
    subtitle: book.subtitle,
    authors: book.authors,
    publisher: book.publisher,
    publishedDate: book.publishedDate,
    isbn10: book.isbn10,
    isbn13: book.isbn13,
    pageCount: book.pageCount,
    description: book.description,
    coverUrl: book.coverUrl,
    categories: book.categories,
    source: "google-books"
  };
}

export function normalizedIsbn(value?: string): string {
  return value?.replace(/[^0-9X]/gi, "").toUpperCase() ?? "";
}

export function isValidIsbn(value?: string): boolean {
  const isbn = normalizedIsbn(value);
  if (/^97[89]\d{10}$/.test(isbn)) {
    const sum = Array.from(isbn.slice(0, 12), (digit, index) =>
      Number(digit) * (index % 2 === 0 ? 1 : 3)
    ).reduce((total, digit) => total + digit, 0);
    return (10 - (sum % 10)) % 10 === Number(isbn[12]);
  }
  if (/^\d{9}[\dX]$/.test(isbn)) {
    const sum = Array.from(isbn, (digit, index) =>
      (10 - index) * (digit === "X" ? 10 : Number(digit))
    ).reduce((total, digit) => total + digit, 0);
    return sum % 11 === 0;
  }
  return false;
}

export function formatDate(value?: string): string {
  if (!value) return "日付なし";
  if (/^\d{4}$/.test(value)) return `${value}年`;
  if (/^\d{4}-\d{2}$/.test(value)) {
    const [year, month] = value.split("-");
    return `${year}年${Number(month)}月`;
  }
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ja-JP", { year: "numeric", month: "short", day: "numeric" }).format(date);
}

export function monthKey(value?: string): string {
  return value?.slice(0, 7) ?? "";
}
