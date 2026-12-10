"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle, Search, Sparkles } from "lucide-react";
import { useLibrary } from "@/components/LibraryProvider";
import type { BookRecommendation, RecommendationHistoryEntry } from "@/lib/recommendations";

interface RecommendationResponse {
  recommendations: BookRecommendation[];
  error?: string;
}

function isRecommendationResponse(value: unknown): value is RecommendationResponse {
  if (typeof value !== "object" || value === null || !("recommendations" in value)) return false;
  const recommendations = value.recommendations;
  return Array.isArray(recommendations) && recommendations.every((item) =>
    typeof item === "object"
    && item !== null
    && "title" in item
    && typeof item.title === "string"
    && "authors" in item
    && Array.isArray(item.authors)
    && item.authors.every((author: unknown) => typeof author === "string")
    && "reason" in item
    && typeof item.reason === "string"
  );
}

function titleKey(title: string): string {
  return title.trim().toLocaleLowerCase("ja-JP").replace(/[　\s:：\-ー・、。,.!?！？「」『』（）()]/g, "");
}

export function RecommendationPanel() {
  const { records } = useLibrary();
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recommendations, setRecommendations] = useState<BookRecommendation[]>([]);

  const finishedRecords = useMemo(() => records
    .filter((record) => record.status === "FINISHED")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 20), [records]);
  const existingTitles = useMemo(() => new Set(records.map((record) => titleKey(record.book.title))), [records]);
  const newRecommendations = recommendations.filter((recommendation) =>
    !existingTitles.has(titleKey(recommendation.title))
  );

  async function requestRecommendations(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || !finishedRecords.length || loading) return;

    const history: RecommendationHistoryEntry[] = finishedRecords.map((record) => ({
      title: record.book.title,
      authors: record.book.authors.slice(0, 5),
      categories: record.book.categories.slice(0, 6),
      tags: record.tags.slice(0, 8),
      ...(record.rating === undefined ? {} : { rating: record.rating })
    }));

    setLoading(true);
    setError("");
    setRecommendations([]);
    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consent: true, history })
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
          ? data.error
          : "おすすめを作成できませんでした。時間をおいて再度お試しください。";
        throw new Error(message);
      }
      if (!isRecommendationResponse(data)) {
        throw new Error("おすすめの形式を確認できませんでした。もう一度お試しください。");
      }
      setRecommendations(data.recommendations);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "おすすめを作成できませんでした。ネットワークを確認してください。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="recommendation-section" aria-labelledby="recommendation-title">
      <div className="recommendation-heading">
        <span className="recommendation-mark" aria-hidden="true"><Sparkles size={21} /></span>
        <div>
          <h2 id="recommendation-title">読書履歴から、次の一冊を</h2>
          <p>読了した本の傾向をもとに、OpenAIが新しい本を提案します。</p>
        </div>
      </div>

      {finishedRecords.length === 0 ? (
        <div className="recommendation-empty">
          <p>読了した本を登録すると、読書傾向に合わせたおすすめを作れます。</p>
          <Link className="text-link" href="/bookshelf">読了本を本棚で確認 <ArrowRight size={15} /></Link>
        </div>
      ) : (
        <>
          <form className="recommendation-form" onSubmit={(event) => void requestRecommendations(event)}>
            <p className="recommendation-privacy">
              送信するのは読了本のタイトル・著者・ジャンル・評価・タグのみです。感想、メモ、引用、プロフィールは送信しません。OpenAIによる処理は同社のAPI利用条件に従います。
            </p>
            <label className="consent-check">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
              <span>送信内容を確認し、OpenAIへの送信に同意します</span>
            </label>
            <div className="recommendation-actions">
              <button className="primary-button" type="submit" disabled={!consent || loading}>
                {loading ? <LoaderCircle size={16} className="spin" /> : <Sparkles size={16} />}
                {loading ? "おすすめを考えています" : "おすすめをつくる"}
              </button>
              <span>{finishedRecords.length}冊の読了記録を使用（最大20冊）</span>
            </div>
          </form>

          {error && <p className="inline-message error" role="alert">{error}</p>}
          {loading && <p className="recommendation-loading" role="status">読書傾向をもとに候補をまとめています。</p>}
          {recommendations.length > 0 && (
            <div className="recommendation-results" aria-live="polite">
              <h3>あなたに合いそうな本</h3>
              {newRecommendations.length ? newRecommendations.map((recommendation, index) => {
                const searchQuery = `${recommendation.title} ${recommendation.authors.join(" ")}`.trim();
                return (
                  <article className="recommendation-result" key={`${recommendation.title}-${index}`}>
                    <div>
                      <h4>{recommendation.title}</h4>
                      <p className="recommendation-authors">{recommendation.authors.join("、") || "著者情報なし"}</p>
                      <p className="recommendation-reason">{recommendation.reason}</p>
                    </div>
                    <Link className="text-link" href={`/search?q=${encodeURIComponent(searchQuery)}`}>
                      Google Booksで確認 <Search size={15} />
                    </Link>
                  </article>
                );
              }) : (
                <p className="recommendation-empty-result">本棚に登録済みの本と重複する候補でした。もう一度おすすめを作成してください。</p>
              )}
              <p className="recommendation-disclaimer">AIの提案には誤りが含まれる場合があります。書名や著者をGoogle Booksで確認してください。</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
