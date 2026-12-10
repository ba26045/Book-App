"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, CalendarDays, Star } from "lucide-react";
import { useLibrary } from "@/components/LibraryProvider";
import { BookCard } from "@/components/BookUI";
import { monthKey } from "@/lib/utils";

export default function StatisticsPage() {
  const { records } = useLibrary();
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const finished = records.filter((record) => record.status === "FINISHED" && record.finishedAt);
  const availableYears = [...new Set([String(new Date().getFullYear()), ...finished.map((record) => record.finishedAt!.slice(0, 4))])].sort((a, b) => b.localeCompare(a));
  const months = useMemo(() => Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    const key = `${year}-${month}`;
    return { key, label: `${index + 1}月`, count: finished.filter((record) => monthKey(record.finishedAt) === key).length };
  }), [finished, year]);
  const maxCount = Math.max(1, ...months.map((month) => month.count));
  const thisYearBooks = finished.filter((record) => record.finishedAt?.startsWith(year));
  const averageRating = records.filter((record) => record.rating).length
    ? records.reduce((sum, record) => sum + (record.rating ?? 0), 0) / records.filter((record) => record.rating).length
    : null;
  const activeReading = records.filter((record) => record.status === "READING").length;
  const unread = records.filter((record) => record.status === "UNREAD").length;
  const recentFinished = [...thisYearBooks].sort((a, b) => (b.finishedAt ?? "").localeCompare(a.finishedAt ?? "")).slice(0, 4);

  return (
    <div className="page statistics-page">
      <header className="page-heading"><div><h1>読書統計</h1><p className="page-subtitle">読書の歩みを、月ごとに振り返る。</p></div><label className="year-select"><span className="sr-only">集計する年</span><CalendarDays size={16} /><select value={year} onChange={(event) => setYear(event.target.value)}>{availableYears.map((value) => <option key={value}>{value}</option>)}</select></label></header>

      <section className="stats-summary" aria-label={`${year}年の読書状況`}>
        <article className="summary-item"><span>今年読了した本</span><strong>{thisYearBooks.length}<small> 冊</small></strong><span>{year}年</span></article>
        <article className="summary-item"><span>読書中</span><strong>{activeReading}<small> 冊</small></strong><Link href="/bookshelf?status=READING">記録を見る <ArrowRight size={13} /></Link></article>
        <article className="summary-item"><span>積読</span><strong>{unread}<small> 冊</small></strong><Link href="/bookshelf?status=UNREAD">本棚を見る <ArrowRight size={13} /></Link></article>
        <article className="summary-item"><span>平均評価</span><strong>{averageRating ? averageRating.toFixed(1) : "—"}<small>{averageRating ? " / 5" : ""}</small></strong><span>{averageRating ? "評価した本" : "まだ評価がありません"}</span></article>
      </section>

      <section className="detail-section chart-section">
        <div className="detail-section-heading"><div><h2>月別の読了冊数</h2><p>読了日を記録した本だけを集計しています。</p></div><span className="chart-total"><BookOpenCheck size={16} />合計 {thisYearBooks.length}冊</span></div>
        <div className="bar-chart" role="img" aria-label={`${year}年の月別読了冊数。${months.map((month) => `${month.label} ${month.count}冊`).join("、")}`}>
          {months.map((month) => (
            <div className="bar-chart-column" key={month.key}>
              <span className="bar-value">{month.count || ""}</span>
              <div className="bar-rail"><div className={`bar-fill ${month.count ? "" : "empty"}`} style={{ height: `${month.count ? Math.max(8, month.count / maxCount * 100) : 0}%` }} /></div>
              <span className="bar-label">{month.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="detail-section status-summary-section">
        <div className="detail-section-heading"><div><h2>本棚の内訳</h2><p>いまの読書状況</p></div></div>
        <div className="status-breakdown">{[
          ["読みたい", "WISH"],
          ["積読", "UNREAD"],
          ["読書中", "READING"],
          ["読了", "FINISHED"],
          ["中断", "PAUSED"],
          ["読むのをやめた", "DROPPED"]
        ].map(([label, status]) => {
          const count = records.filter((record) => record.status === status).length;
          return <Link key={status} href={`/bookshelf?status=${status}`}><span>{label}</span><strong>{count}冊</strong><span className="breakdown-track"><i style={{ width: `${records.length ? count / records.length * 100 : 0}%` }} /></span></Link>;
        })}</div>
      </section>

      {recentFinished.length > 0 && <section className="recent-section"><div className="section-title-row"><div><h2>{year}年に読了した本</h2><p className="section-caption">最近読了した本</p></div><Star size={16} /></div><div className="recent-grid">{recentFinished.map((record) => <BookCard key={record.id} record={record} />)}</div></section>}
    </div>
  );
}
