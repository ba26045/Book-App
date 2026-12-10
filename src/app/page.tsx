"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, CalendarDays, ChevronDown, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { BookCover, EmptyState, Rating, StatusBadge } from "@/components/BookUI";
import { useLibrary } from "@/components/LibraryProvider";
import { RecommendationPanel } from "@/components/RecommendationPanel";
import type { ReadingRecord } from "@/lib/types";
import { monthKey } from "@/lib/utils";

function HomeJCard({ record, featured = false }: { record: ReadingRecord; featured?: boolean }) {
  const author = record.book.authors.join("、") || "著者情報なし";
  const isbn = record.book.isbn13 ?? record.book.isbn10;

  return (
    <details className={`jcard-record ${featured ? "jcard-featured" : "jcard-recent"}`}>
      <summary className="jcard-summary">
        <BookCover book={record.book} className="jcard-cover" />
        <div className="jcard-copy">
          <span className="jcard-label">{featured ? "NOW READING" : "ON THE SHELF"}</span>
          <h3>{record.book.title}</h3>
          <span className="jcard-author">{author}</span>
          <div className="jcard-status-row">
            <StatusBadge status={record.status} />
            <span className="jcard-progress-value">{record.progress}%</span>
          </div>
          <progress
            className="jcard-progress"
            value={record.progress}
            max={100}
            aria-label={`${record.book.title}の読書の進み具合`}
          >
            {record.progress}%
          </progress>
        </div>
        <span className="jcard-toggle">
          <span className="jcard-toggle-label">
            <span className="jcard-open-label">記録をひらく</span>
            <span className="jcard-close-label">閉じる</span>
          </span>
          <ChevronDown size={17} aria-hidden="true" />
        </span>
      </summary>
      <div className="jcard-fold">
        {record.book.subtitle && <p className="jcard-subtitle">{record.book.subtitle}</p>}
        <div className="jcard-fact-list">
          <div className="jcard-fact">
            <span>読書状況</span>
            <StatusBadge status={record.status} />
          </div>
          {record.rating !== undefined && (
            <div className="jcard-fact">
              <span>評価</span>
              <Rating value={record.rating} compact />
            </div>
          )}
          {record.book.publisher && (
            <div className="jcard-fact">
              <span>出版社</span>
              <strong>{record.book.publisher}</strong>
            </div>
          )}
          {isbn && (
            <div className="jcard-fact">
              <span>ISBN</span>
              <strong>{isbn}</strong>
            </div>
          )}
        </div>
        <div className="jcard-record-counts" aria-label="記録の件数">
          <span><strong>{record.notes.length}</strong> 件のメモ</span>
          <span><strong>{record.quotes.length}</strong> 件の引用</span>
        </div>
        {record.tags.length > 0 && (
          <div className="jcard-tags" aria-label="タグ">
            {record.tags.map((tag) => <span className="tag-chip" key={tag}>{tag}</span>)}
          </div>
        )}
        <Link className="jcard-detail-link" href={`/books/${record.id}`}>
          本の詳細と記録を開く <ArrowRight size={16} />
        </Link>
      </div>
    </details>
  );
}

function HomeCounts({ finishedThisMonth, wishlistCount }: { finishedThisMonth: number; wishlistCount: number }) {
  return (
    <aside className="home-counts" aria-label="本棚の冊数">
      <h3>本棚のいま</h3>
      <div className="home-count-item">
        <div className="home-count-copy">
          <span className="home-count-label">今月読了した本</span>
          <span className="home-count-note">読了日を記録した本</span>
        </div>
        <strong>{finishedThisMonth}<small>冊</small></strong>
      </div>
      <Link className="home-count-item home-count-link" href="/bookshelf?status=WISH">
        <span className="home-count-copy">
          <span className="home-count-label">読みたい本</span>
          <span className="home-count-note">本棚の候補を見る</span>
        </span>
        <strong>{wishlistCount}<small>冊</small></strong>
        <ArrowRight className="home-count-arrow" size={17} aria-hidden="true" />
      </Link>
    </aside>
  );
}

export default function HomePage() {
  const { records, profile, ready } = useLibrary();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const dateLabel = new Intl.DateTimeFormat("ja-JP", { month: "long", day: "numeric" }).format(now);
  const weekday = new Intl.DateTimeFormat("ja-JP", { weekday: "long" }).format(now);
  const currentReading = records.find((record) => record.status === "READING");
  const recentRecords = useMemo(
    () => [...records].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 3),
    [records]
  );
  const finishedThisMonth = records.filter(
    (record) => record.status === "FINISHED" && monthKey(record.finishedAt) === currentMonth
  ).length;
  const wishlistCount = records.filter((record) => record.status === "WISH").length;
  const readingCount = records.filter((record) => record.status === "READING").length;

  function searchFromHome(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="page home-page">
      <header className="home-masthead">
        <div className="home-heading-row">
          <div className="home-heading-copy">
            <h1>{profile.displayName}さんの本棚</h1>
            <p>本を探して、読書のつづきを記録する場所です。</p>
          </div>
          <div className="home-date-note">
            <span className="home-date-label">TODAY</span>
            <time dateTime={dateTime}>
              <CalendarDays size={15} aria-hidden="true" />
              <span>{dateLabel}・{weekday}</span>
            </time>
          </div>
        </div>
        <form className="home-search" onSubmit={searchFromHome}>
          <Search size={20} aria-hidden="true" />
          <input
            aria-label="本を検索"
            maxLength={200}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="タイトル・著者・ISBNから本を探す"
          />
          <button className="primary-button" type="submit">
            本を検索 <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>
      </header>

      {!ready ? (
        <section className="skeleton-home" aria-label="本棚を読み込み中">
          <div className="skeleton-block" /><div className="skeleton-block" /><div className="skeleton-block" />
        </section>
      ) : (
        <>
          <div className="section-title-row home-section-title">
            <h2>読書のつづき</h2>
            <Link className="text-link" href="/bookshelf">記録をすべて見る <ArrowRight size={15} /></Link>
          </div>
          <section className="home-workspace" aria-label="読書の記録">
            <div className="home-reading-column">
              {currentReading ? (
                <HomeJCard record={currentReading} featured />
              ) : (
                <section className="home-empty-reading">
                  <div>
                    <h3>読書中の本はありません</h3>
                    <p>本棚から読書中の本を選ぶか、新しい一冊を探しましょう。</p>
                  </div>
                  <Link className="reading-action" href="/search"><Search size={17} />本を探す</Link>
                </section>
              )}
            </div>
            <HomeCounts finishedThisMonth={finishedThisMonth} wishlistCount={wishlistCount} />
          </section>

          <section className="recent-section">
            <div className="section-title-row">
              <div>
                <h2>最近追加した本</h2>
                <p className="section-caption">カードをひらくと、読書記録を確認できます</p>
              </div>
              <Link className="text-link" href="/bookshelf">本棚を見る <ArrowRight size={15} /></Link>
            </div>
            {recentRecords.length ? (
              <div className="recent-grid">
                {recentRecords.map((record) => <HomeJCard key={record.id} record={record} />)}
              </div>
            ) : (
              <EmptyState
                title="最初の一冊を本棚へ"
                description="本を検索して、読みたい本や読書中の本を登録できます。"
                action={<Link className="primary-button" href="/search"><Search size={16} />本を検索する</Link>}
              />
            )}
          </section>
          <RecommendationPanel />
          <div className="home-footer-note"><Sparkles size={15} />読書の記録はこのブラウザーに保存されます。</div>
          <span className="sr-only">{readingCount}冊を読書中</span>
        </>
      )}
    </div>
  );
}
