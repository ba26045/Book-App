"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, Star } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { BookMetadata, ReadingRecord, ReadingStatus } from "@/lib/types";
import { statusLabel } from "@/lib/types";

export function BookCover({ book, className = "" }: { book: BookMetadata; className?: string }) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [book.coverUrl]);

  return (
    <div className={`book-cover ${className}`} style={{ "--cover-tone": coverTone(book.title) } as CSSProperties}>
      {book.coverUrl && !imageFailed ? (
        <Image
          src={book.coverUrl}
          alt={`${book.title}の表紙`}
          fill
          sizes="(max-width: 700px) 34vw, 180px"
          unoptimized
          className="cover-image"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="cover-art" aria-hidden="true">
          <span className="cover-symbol">{book.title.slice(0, 1)}</span>
          <span className="cover-line" />
          <strong>{book.title}</strong>
          <small>{book.authors[0] ?? "著者情報なし"}</small>
        </div>
      )}
    </div>
  );
}

function coverTone(title: string): string {
  const colors = ["#344a5c", "#52766a", "#885d50", "#657451", "#777093", "#a16c42", "#4d687c"];
  const index = Array.from(title).reduce((total, char) => total + char.charCodeAt(0), 0) % colors.length;
  return colors[index];
}

export function StatusBadge({ status }: { status: ReadingStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{statusLabel(status)}</span>;
}

export function Rating({ value, compact = false }: { value?: number; compact?: boolean }) {
  if (!value) return <span className="rating-empty">未評価</span>;
  return (
    <span className={`rating ${compact ? "compact" : ""}`} aria-label={`${value} / 5`}>
      <Star size={compact ? 13 : 16} fill="currentColor" />
      <strong>{value}</strong>{!compact && <span>/ 5</span>}
    </span>
  );
}

export function RatingPicker({
  value,
  onChange,
  label = "評価"
}: {
  value?: number;
  onChange: (value: number | undefined) => void;
  label?: string;
}) {
  return (
    <fieldset className="rating-picker">
      <legend>{label}</legend>
      <div role="radiogroup" aria-label={label} className="rating-options">
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            className={value === rating ? "selected" : ""}
            role="radio"
            aria-checked={value === rating}
            aria-label={`${rating}つ星`}
            onClick={() => onChange(value === rating ? undefined : rating)}
          >
            <Star size={21} fill={value && rating <= value ? "currentColor" : "none"} />
          </button>
        ))}
        {value && <button type="button" className="clear-rating" onClick={() => onChange(undefined)}>解除</button>}
      </div>
    </fieldset>
  );
}

export function BookCard({ record, view = "grid" }: { record: ReadingRecord; view?: "grid" | "list" }) {
  return (
    <Link href={`/books/${record.id}`} className={`book-card book-card-${view}`}>
      <BookCover book={record.book} />
      <div className="book-card-copy">
        <div className="book-card-title-row">
          <h3>{record.book.title}</h3>
          {record.rating && <Rating value={record.rating} compact />}
        </div>
        <p>{record.book.authors.join("、") || "著者情報なし"}</p>
        <div className="book-card-meta">
          <StatusBadge status={record.status} />
          {record.tags.slice(0, 2).map((tag) => <span className="tag-chip" key={tag}>{tag}</span>)}
        </div>
      </div>
      <span className="sr-only">詳細を表示</span>
    </Link>
  );
}

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <section className="empty-state">
      <span className="empty-icon"><BookOpen size={22} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </section>
  );
}
