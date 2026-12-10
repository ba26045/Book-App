"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, Grid2X2, List, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { useLibrary } from "@/components/LibraryProvider";
import { BookCard, EmptyState } from "@/components/BookUI";
import { OWNERSHIP_TYPES, READING_STATUSES, type OwnershipType, type ReadingStatus } from "@/lib/types";

type SortKey = "added-desc" | "added-asc" | "finished-desc" | "published-desc" | "rating-desc" | "title-asc" | "author-asc";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "added-desc", label: "登録日の新しい順" },
  { value: "added-asc", label: "登録日の古い順" },
  { value: "finished-desc", label: "読了日の新しい順" },
  { value: "published-desc", label: "発売日の新しい順" },
  { value: "rating-desc", label: "評価の高い順" },
  { value: "title-asc", label: "タイトル順" },
  { value: "author-asc", label: "著者名順" }
];

export default function BookshelfPage() {
  const { records } = useLibrary();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReadingStatus | "ALL">("ALL");
  const [rating, setRating] = useState("ALL");
  const [tag, setTag] = useState("ALL");
  const [author, setAuthor] = useState("ALL");
  const [year, setYear] = useState("ALL");
  const [addedMonth, setAddedMonth] = useState("ALL");
  const [finishedMonth, setFinishedMonth] = useState("ALL");
  const [ownership, setOwnership] = useState<OwnershipType | "ALL">("ALL");
  const [sort, setSort] = useState<SortKey>("added-desc");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const filter = params.get("status");
    if (filter && READING_STATUSES.some((option) => option.value === filter)) setStatus(filter as ReadingStatus);
  }, []);

  const authors = useMemo(() => [...new Set(records.flatMap((record) => record.book.authors))].sort((a, b) => a.localeCompare(b, "ja")), [records]);
  const tags = useMemo(() => [...new Set(records.flatMap((record) => record.tags))].sort((a, b) => a.localeCompare(b, "ja")), [records]);
  const years = useMemo(() => [...new Set(records.map((record) => record.book.publishedDate?.slice(0, 4)).filter((value): value is string => Boolean(value)))].sort((a, b) => b.localeCompare(a)), [records]);
  const addedMonths = useMemo(() => [...new Set(records.map((record) => record.addedAt.slice(0, 7)))].sort((a, b) => b.localeCompare(a)), [records]);
  const finishedMonths = useMemo(() => [...new Set(records.map((record) => record.finishedAt?.slice(0, 7)).filter((value): value is string => Boolean(value)))].sort((a, b) => b.localeCompare(a)), [records]);

  const filteredRecords = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("ja");
    return records.filter((record) => {
      const matchesText = !needle || [
        record.book.title,
        record.book.subtitle,
        ...record.book.authors,
        record.reviewTitle,
        record.review,
        ...record.notes.map((note) => note.body),
        ...record.tags
      ].filter(Boolean).join(" ").toLocaleLowerCase("ja").includes(needle);
      return matchesText
        && (status === "ALL" || record.status === status)
        && (rating === "ALL" || record.rating === Number(rating))
        && (tag === "ALL" || record.tags.includes(tag))
        && (author === "ALL" || record.book.authors.includes(author))
        && (year === "ALL" || record.book.publishedDate?.startsWith(year))
        && (addedMonth === "ALL" || record.addedAt.startsWith(addedMonth))
        && (finishedMonth === "ALL" || record.finishedAt?.startsWith(finishedMonth))
        && (ownership === "ALL" || record.ownership === ownership);
    });
  }, [records, query, status, rating, tag, author, year, addedMonth, finishedMonth, ownership]);

  const sortedRecords = useMemo(() => [...filteredRecords].sort((a, b) => {
    switch (sort) {
      case "added-asc": return a.addedAt.localeCompare(b.addedAt);
      case "finished-desc": return (b.finishedAt ?? "").localeCompare(a.finishedAt ?? "");
      case "published-desc": return (b.book.publishedDate ?? "").localeCompare(a.book.publishedDate ?? "");
      case "rating-desc": return (b.rating ?? 0) - (a.rating ?? 0);
      case "title-asc": return a.book.title.localeCompare(b.book.title, "ja");
      case "author-asc": return (a.book.authors[0] ?? "").localeCompare(b.book.authors[0] ?? "", "ja");
      default: return b.addedAt.localeCompare(a.addedAt);
    }
  }), [filteredRecords, sort]);

  const activeFilters = status !== "ALL" || rating !== "ALL" || tag !== "ALL" || author !== "ALL" || year !== "ALL" || addedMonth !== "ALL" || finishedMonth !== "ALL" || ownership !== "ALL";

  function resetFilters() {
    setStatus("ALL");
    setRating("ALL");
    setTag("ALL");
    setAuthor("ALL");
    setYear("ALL");
    setAddedMonth("ALL");
    setFinishedMonth("ALL");
    setOwnership("ALL");
    setQuery("");
  }

  return (
    <div className="page bookshelf-page">
      <header className="page-heading bookshelf-heading">
        <div><h1>本棚</h1><p className="page-subtitle">読んだ本も、これから読む本も。</p></div>
        <Link className="primary-button" href="/search"><Plus size={17} />本を追加</Link>
      </header>

      <div className="shelf-toolbar">
        <label className="shelf-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="タイトル・著者・感想・メモを検索" /><span className="shelf-total">{sortedRecords.length} / {records.length}冊</span></label>
        <label className="sort-control"><ArrowDownUp size={16} /><span className="sr-only">並び替え</span><select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>{sortOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
        <div className="view-switch" role="group" aria-label="表示形式">
          <button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")} aria-label="表紙グリッド表示" aria-pressed={view === "grid"}><Grid2X2 size={17} /></button>
          <button className={view === "list" ? "active" : ""} onClick={() => setView("list")} aria-label="リスト表示" aria-pressed={view === "list"}><List size={18} /></button>
        </div>
      </div>

      <div className="filter-toolbar">
        <div className="status-filters" aria-label="読書状況で絞り込み">
          <button className={status === "ALL" ? "active" : ""} onClick={() => setStatus("ALL")}>すべて <span>{records.length}</span></button>
          {READING_STATUSES.map((option) => (
            <button key={option.value} className={status === option.value ? "active" : ""} onClick={() => setStatus(option.value)}>
              {option.label}<span>{records.filter((record) => record.status === option.value).length}</span>
            </button>
          ))}
        </div>
        <button className={`filter-toggle ${filtersOpen ? "active" : ""}`} onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen}><SlidersHorizontal size={16} />絞り込み</button>
      </div>

      {filtersOpen && (
        <section className="advanced-filters" aria-label="詳細な絞り込み">
          <label>評価<select value={rating} onChange={(event) => setRating(event.target.value)}><option value="ALL">すべて</option>{[5, 4, 3, 2, 1].map((value) => <option value={value} key={value}>{value}つ星</option>)}</select></label>
          <label>タグ<select value={tag} onChange={(event) => setTag(event.target.value)}><option value="ALL">すべて</option>{tags.map((value) => <option value={value} key={value}>{value}</option>)}</select></label>
          <label>著者<select value={author} onChange={(event) => setAuthor(event.target.value)}><option value="ALL">すべて</option>{authors.map((value) => <option value={value} key={value}>{value}</option>)}</select></label>
          <label>出版年<select value={year} onChange={(event) => setYear(event.target.value)}><option value="ALL">すべて</option>{years.map((value) => <option value={value} key={value}>{value}年</option>)}</select></label>
          <label>登録月<select value={addedMonth} onChange={(event) => setAddedMonth(event.target.value)}><option value="ALL">すべて</option>{addedMonths.map((value) => <option value={value} key={value}>{value.replace("-", "年")}月</option>)}</select></label>
          <label>読了月<select value={finishedMonth} onChange={(event) => setFinishedMonth(event.target.value)}><option value="ALL">すべて</option>{finishedMonths.map((value) => <option value={value} key={value}>{value.replace("-", "年")}月</option>)}</select></label>
          <label>所有状態<select value={ownership} onChange={(event) => setOwnership(event.target.value as OwnershipType | "ALL")}><option value="ALL">すべて</option>{OWNERSHIP_TYPES.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
          {activeFilters && <button className="reset-filters" onClick={resetFilters}><X size={14} />条件をクリア</button>}
        </section>
      )}

      {sortedRecords.length ? (
        <section className={`book-collection ${view}`} aria-label="本棚の書籍">
          {sortedRecords.map((record) => <BookCard key={record.id} record={record} view={view} />)}
        </section>
      ) : records.length ? (
        <EmptyState title="条件に合う本がありません" description="検索語や絞り込み条件を変えてください。" action={<button className="secondary-button" onClick={resetFilters}>絞り込みを解除</button>} />
      ) : (
        <EmptyState title="まだ本が登録されていません" description="タイトル・著者・ISBNから検索して、最初の一冊を本棚に加えましょう。" action={<Link className="primary-button" href="/search"><Search size={16} />本を検索する</Link>} />
      )}
    </div>
  );
}
