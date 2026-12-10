"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, LoaderCircle, ScanLine, Search } from "lucide-react";
import { useLibrary } from "@/components/LibraryProvider";
import { BookCover, EmptyState, StatusBadge } from "@/components/BookUI";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { READING_STATUSES, type GoogleBookResult, type ReadingStatus } from "@/lib/types";
import { bookFromGoogleResult } from "@/lib/utils";

type SearchField = "all" | "intitle" | "inauthor" | "isbn" | "inpublisher";
const fields: { value: SearchField; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "intitle", label: "タイトル" },
  { value: "inauthor", label: "著者" },
  { value: "isbn", label: "ISBN" },
  { value: "inpublisher", label: "出版社" }
];

interface SearchResponse {
  items: GoogleBookResult[];
  totalItems: number;
  error?: string;
}

export default function SearchPage() {
  const { records, addBook } = useLibrary();
  const [query, setQuery] = useState("");
  const [field, setField] = useState<SearchField>("all");
  const [results, setResults] = useState<GoogleBookResult[]>([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<GoogleBookResult | null>(null);
  const [status, setStatus] = useState<ReadingStatus>("WISH");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);

  const duplicate = useMemo(() => selected && records.some((record) =>
    record.book.volumeId === selected.volumeId
    || (!!selected.isbn13 && record.book.isbn13 === selected.isbn13)
    || (!!selected.isbn10 && record.book.isbn10 === selected.isbn10)
  ), [records, selected]);

  const searchBooks = useCallback(async (searchTerm: string, searchField: SearchField) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setError("タイトル、著者、ISBN、出版社のいずれかを入力してください。");
      return;
    }
    if (trimmed.length > 200) {
      setError("検索語は200文字以内で入力してください。");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");
    setSelected(null);
    setResults([]);
    setTotal(0);
    const qualifiedQuery = searchField === "all" ? trimmed : `${searchField}:${trimmed}`;
    try {
      const response = await fetch(`/api/books/search?q=${encodeURIComponent(qualifiedQuery)}`);
      const data = (await response.json()) as SearchResponse;
      if (!response.ok) throw new Error(data.error || "書籍を検索できませんでした。");
      setResults(data.items ?? []);
      setTotal(data.totalItems ?? 0);
      if (!data.items?.length) setNotice("該当する本が見つかりませんでした。検索語を変えてもう一度お試しください。");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "検索に失敗しました。ネットワークを確認してください。");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialQuery = new URLSearchParams(window.location.search).get("q");
    if (initialQuery) {
      setQuery(initialQuery);
      void searchBooks(initialQuery, "all");
    }
  }, [searchBooks]);

  const handleBarcodeDetected = useCallback((isbn: string) => {
    setQuery(isbn);
    setField("isbn");
    setScannerOpen(false);
    void searchBooks(isbn, "isbn");
  }, [searchBooks]);

  function saveBook() {
    if (!selected) return;
    const result = addBook(bookFromGoogleResult(selected), status);
    setNotice(result ?? `「${selected.title}」を本棚に追加しました。`);
    if (!result) setSelected(null);
  }

  return (
    <div className="page search-page">
      <header className="page-heading"><div><h1>本を検索</h1><p className="page-subtitle">書誌情報を確かめてから、自分の本棚へ。</p></div></header>
      <form className="search-page-form" onSubmit={(event) => { event.preventDefault(); void searchBooks(query, field); }}>
        <label className="field-label" htmlFor="book-query">検索キーワード</label>
        <div className="search-control">
          <select aria-label="検索対象" value={field} onChange={(event) => setField(event.target.value as SearchField)}>
            {fields.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}
          </select>
          <input id="book-query" maxLength={200} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="タイトル、著者、ISBN、出版社" />
          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? <LoaderCircle size={17} className="spin" /> : <Search size={17} />}
            {loading ? "検索中" : "検索"}
          </button>
        </div>
        <div className="search-assist-row">
          <p className="field-hint">ISBNはハイフンあり・なしのどちらでも検索できます。書誌情報はGoogle Booksから取得します。</p>
          <button type="button" className="secondary-button barcode-open" onClick={() => setScannerOpen(true)}>
            <ScanLine size={17} />バーコードを読み取る
          </button>
        </div>
      </form>
      {scannerOpen && <BarcodeScanner onDetected={handleBarcodeDetected} onClose={() => setScannerOpen(false)} />}
      {error && <p className="inline-message error" role="alert">{error}<button onClick={() => void searchBooks(query, field)}>再検索</button></p>}
      {notice && <p className={`inline-message ${notice.includes("追加しました") ? "success" : ""}`} role="status">{notice}</p>}

      {loading ? (
        <div className="loading-state"><LoaderCircle size={22} className="spin" /><span>書籍情報を検索しています</span></div>
      ) : results.length ? (
        <>
          <div className="search-results-heading"><h2>検索結果</h2><span>{total.toLocaleString("ja-JP")}件</span></div>
          <div className="search-layout">
            <section className="search-results-list" aria-label="検索結果">
              {results.map((book) => (
                <button className={`search-result-row ${selected?.volumeId === book.volumeId ? "selected" : ""}`} key={book.volumeId} onClick={() => setSelected(book)}>
                  <BookCover book={bookFromGoogleResult(book)} className="search-result-cover" />
                  <span className="search-result-copy">
                    <strong>{book.title}</strong>
                    {book.subtitle && <span>{book.subtitle}</span>}
                    <small>{book.authors.join("、") || "著者情報なし"}</small>
                    <small>{[book.publisher, book.publishedDate].filter(Boolean).join(" ・ ") || "出版情報なし"}</small>
                  </span>
                  <ArrowRight size={17} />
                </button>
              ))}
            </section>
            {selected ? (
              <aside className="selected-book-panel">
                <div className="selected-book-header">
                  <h2>書籍情報</h2>
                  <button className="text-link" onClick={() => setSelected(null)}>閉じる</button>
                </div>
                <div className="selected-book-heading">
                  <BookCover book={bookFromGoogleResult(selected)} className="selected-book-cover" />
                  <div><h3>{selected.title}</h3><p>{selected.authors.join("、") || "著者情報なし"}</p></div>
                </div>
                <dl className="book-facts">
                  {selected.publisher && <div><dt>出版社</dt><dd>{selected.publisher}</dd></div>}
                  {selected.publishedDate && <div><dt>出版日</dt><dd>{selected.publishedDate}</dd></div>}
                  {selected.pageCount && <div><dt>ページ</dt><dd>{selected.pageCount}ページ</dd></div>}
                  {selected.isbn13 && <div><dt>ISBN</dt><dd>{selected.isbn13}</dd></div>}
                  {selected.categories.length > 0 && <div><dt>ジャンル</dt><dd>{selected.categories.join("、")}</dd></div>}
                </dl>
                {selected.description && <div className="description-copy"><h4>書籍概要</h4><p>{selected.description}</p></div>}
                <label className="field-label" htmlFor="status-select">本棚に登録する状態</label>
                <select id="status-select" className="input-control" value={status} onChange={(event) => setStatus(event.target.value as ReadingStatus)}>
                  {READING_STATUSES.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}
                </select>
                {duplicate && <p className="inline-message error">この本はすでに本棚に登録されています。</p>}
                <button className="primary-button full-width" onClick={saveBook} disabled={Boolean(duplicate)}><BookOpen size={16} />本棚に追加</button>
                <p className="private-notice">本棚の記録はこのブラウザーに保存されます。</p>
              </aside>
            ) : (
              <aside className="search-detail-empty"><Search size={21} /><p>本を選ぶと、表紙や概要を確認できます。</p></aside>
            )}
          </div>
        </>
      ) : notice && !loading ? (
        <EmptyState title="見つかりませんでした" description="検索語を変えて、もう一度検索してください。" />
      ) : (
        <section className="search-welcome">
          <div className="search-welcome-art"><BookOpen size={30} /></div>
          <h2>次に読む一冊を見つけましょう</h2>
          <p>タイトル・著者・ISBN・出版社から検索し、書誌情報を見てから本棚に加えられます。</p>
          <Link className="subtle-link" href="/bookshelf">登録済みの本を見る <ArrowRight size={15} /></Link>
        </section>
      )}
    </div>
  );
}
