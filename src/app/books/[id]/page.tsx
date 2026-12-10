"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, Check, ExternalLink, Plus, Quote, Save, Trash2 } from "lucide-react";
import { useLibrary } from "@/components/LibraryProvider";
import { BookCover, Rating, RatingPicker, StatusBadge } from "@/components/BookUI";
import { OWNERSHIP_TYPES, READING_STATUSES, type NoteKind, type ReadingNote, type ReadingQuote, type ReadingStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const noteKinds: NoteKind[] = ["学び", "疑問", "アイデア", "要約", "行動", "その他"];

export default function BookDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { records, updateRecord, removeRecord } = useLibrary();
  const record = useMemo(() => records.find((item) => item.id === params.id), [records, params.id]);
  const [reviewTitle, setReviewTitle] = useState(record?.reviewTitle ?? "");
  const [review, setReview] = useState(record?.review ?? "");
  const [reviewError, setReviewError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteKind, setNoteKind] = useState<NoteKind>("学び");
  const [notePage, setNotePage] = useState("");
  const [noteChapter, setNoteChapter] = useState("");
  const [quoteBody, setQuoteBody] = useState("");
  const [quotePage, setQuotePage] = useState("");
  const [quoteComment, setQuoteComment] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [dateError, setDateError] = useState("");

  useEffect(() => {
    if (!record) return;
    setReviewTitle(record.reviewTitle);
    setReview(record.review);
  }, [record?.id, record?.reviewTitle, record?.review]);

  if (!record) {
    return (
      <div className="page">
        <Link className="back-link" href="/bookshelf"><ArrowLeft size={16} />本棚に戻る</Link>
        <section className="not-found"><h1>本が見つかりません</h1><p>本棚から削除されたか、このブラウザーに保存されていません。</p><Link className="primary-button" href="/bookshelf">本棚を開く</Link></section>
      </div>
    );
  }
  const currentRecord = record;

  function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!review.trim()) {
      setReviewError("感想を入力してください。削除する場合は「感想を削除」を選んでください。");
      return;
    }
    if (review.length > 10_000) {
      setReviewError("感想は10,000文字以内で入力してください。");
      return;
    }
    updateRecord(currentRecord.id, { reviewTitle: reviewTitle.trim(), review: review.trim() });
    setReviewError("");
    setSavedMessage("感想を保存しました。");
  }

  function deleteReview() {
    if (!window.confirm("この本の感想を削除しますか？")) return;
    updateRecord(currentRecord.id, { reviewTitle: "", review: "", spoiler: false });
    setReviewTitle("");
    setReview("");
    setReviewError("");
    setSavedMessage("感想を削除しました。");
  }

  function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!noteBody.trim()) return;
    const note: ReadingNote = {
      id: crypto.randomUUID(),
      body: noteBody.trim(),
      page: notePage ? Number(notePage) : undefined,
      chapter: noteChapter.trim() || undefined,
      kind: noteKind,
      createdAt: new Date().toISOString()
    };
    updateRecord(currentRecord.id, { notes: [note, ...currentRecord.notes] });
    setNoteBody("");
    setNotePage("");
    setNoteChapter("");
    setSavedMessage("メモを追加しました。");
  }

  function updateNote(note: ReadingNote, updates: Partial<ReadingNote>) {
    updateRecord(currentRecord.id, { notes: currentRecord.notes.map((item) => item.id === note.id ? { ...item, ...updates } : item) });
  }

  function addQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quoteBody.trim()) return;
    if (quoteBody.length > 500) return;
    const quote: ReadingQuote = {
      id: crypto.randomUUID(),
      body: quoteBody.trim(),
      page: quotePage ? Number(quotePage) : undefined,
      comment: quoteComment.trim() || undefined,
      createdAt: new Date().toISOString()
    };
    updateRecord(currentRecord.id, { quotes: [quote, ...currentRecord.quotes] });
    setQuoteBody("");
    setQuotePage("");
    setQuoteComment("");
    setSavedMessage("フレーズを保存しました。");
  }

  function updateQuote(quote: ReadingQuote, updates: Partial<ReadingQuote>) {
    updateRecord(currentRecord.id, { quotes: currentRecord.quotes.map((item) => item.id === quote.id ? { ...item, ...updates } : item) });
  }

  function addTag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const tag = tagInput.trim().slice(0, 30);
    if (!tag || currentRecord.tags.some((item) => item.toLocaleLowerCase("ja") === tag.toLocaleLowerCase("ja"))) return;
    updateRecord(currentRecord.id, { tags: [...currentRecord.tags, tag] });
    setTagInput("");
  }

  function changeStatus(status: ReadingStatus) {
    const today = new Date().toISOString().slice(0, 10);
    updateRecord(currentRecord.id, {
      status,
      startedAt: status === "READING" && !currentRecord.startedAt ? today : currentRecord.startedAt,
      finishedAt: status === "FINISHED" ? currentRecord.finishedAt || today : currentRecord.finishedAt,
      progress: status === "FINISHED" ? 100 : status === "READING" ? currentRecord.progress : 0
    });
  }

  function changeDates(startedAt: string, finishedAt: string) {
    if (startedAt && finishedAt && finishedAt < startedAt) {
      setDateError("読了日は読書開始日と同じ日か、それより後の日付にしてください。");
      return;
    }
    setDateError("");
    updateRecord(currentRecord.id, { startedAt: startedAt || undefined, finishedAt: finishedAt || undefined });
  }

  function deleteBook() {
    if (!window.confirm(`「${currentRecord.book.title}」と、この本の読書記録を本棚から削除しますか？`)) return;
    removeRecord(currentRecord.id);
    router.push("/bookshelf");
  }

  return (
    <div className="page book-detail-page">
      <Link className="back-link" href="/bookshelf"><ArrowLeft size={16} />本棚</Link>
      <header className="detail-main-heading">
        <BookCover book={record.book} className="detail-cover" />
        <div className="detail-book-heading">
          <div className="detail-status-line"><StatusBadge status={record.status} /><span>本棚に追加：{formatDate(record.addedAt)}</span></div>
          <h1>{record.book.title}</h1>
          {record.book.subtitle && <p className="detail-subtitle">{record.book.subtitle}</p>}
          <p className="detail-authors">{record.book.authors.join("、") || "著者情報なし"}</p>
          <Rating value={record.rating} />
          {record.book.volumeId && <div className="detail-book-actions"><a className="subtle-link" href={`https://books.google.com/books?id=${encodeURIComponent(record.book.volumeId)}`} target="_blank" rel="noreferrer">Google Books <ExternalLink size={14} /></a></div>}
        </div>
      </header>

      <div className="book-detail-layout">
        <div className="detail-primary">
          <section className="detail-section record-section">
            <header className="detail-section-heading"><div><h2>読書記録</h2><p>読み進めた日付や状態を残せます。</p></div><StatusBadge status={record.status} /></header>
            <div className="record-fields">
              <label>読書状況<select className="input-control" value={record.status} onChange={(event) => changeStatus(event.target.value as ReadingStatus)}>{READING_STATUSES.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
              <label>所有状態<select className="input-control" value={record.ownership} onChange={(event) => updateRecord(record.id, { ownership: event.target.value as typeof record.ownership })}>{OWNERSHIP_TYPES.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
              <label>読み始めた日<input className="input-control" type="date" value={record.startedAt ?? ""} onChange={(event) => changeDates(event.target.value, record.finishedAt ?? "")} /></label>
              <label>読み終えた日<input className="input-control" type="date" value={record.finishedAt ?? ""} onChange={(event) => changeDates(record.startedAt ?? "", event.target.value)} /></label>
            </div>
            {dateError && <p className="inline-message error">{dateError}</p>}
            {record.status === "READING" && <label className="progress-editor">読書の進み具合 <span>{record.progress}%</span><input type="range" min="0" max="100" step="1" value={record.progress} onChange={(event) => updateRecord(record.id, { progress: Number(event.target.value) })} /></label>}
            <RatingPicker value={record.rating} onChange={(rating) => updateRecord(record.id, { rating })} label="この本の評価" />
          </section>

          <section className="detail-section">
            <header className="detail-section-heading"><div><h2>感想</h2><p>自分だけの読書レビュー。現在は非公開で保存されます。</p></div></header>
            <form className="stack-form" onSubmit={saveReview}>
              <label>タイトル（任意）<input className="input-control" maxLength={200} value={reviewTitle} onChange={(event) => setReviewTitle(event.target.value)} placeholder="この本をひとことで表すと" /></label>
              <label>感想<textarea className="input-control textarea" maxLength={10_000} value={review} onChange={(event) => setReview(event.target.value)} placeholder="心に残ったことや、考えたことを記録する" rows={6} /></label>
              <div className="form-actions"><span className="character-count">{review.length.toLocaleString("ja-JP")} / 10,000</span><div className="button-row"><button className="primary-button" type="submit"><Save size={16} />感想を保存</button>{currentRecord.review && <button className="quiet-danger" type="button" onClick={deleteReview}><Trash2 size={14} />感想を削除</button>}</div></div>
              {reviewError && <p className="inline-message error">{reviewError}</p>}
            </form>
          </section>

          <section className="detail-section">
            <header className="detail-section-heading"><div><h2>読書メモ</h2><p>学びや疑問をあとから検索できます。</p></div><span className="section-count">{record.notes.length}</span></header>
            <form className="stack-form note-form" onSubmit={addNote}>
              <label>メモの種類<select className="input-control" value={noteKind} onChange={(event) => setNoteKind(event.target.value as NoteKind)}>{noteKinds.map((kind) => <option key={kind}>{kind}</option>)}</select></label>
              <label>メモ<textarea className="input-control textarea" value={noteBody} maxLength={5000} onChange={(event) => setNoteBody(event.target.value)} rows={3} placeholder="ここに気づきを書き留める" required /></label>
              <div className="note-fields"><label>ページ<input className="input-control" type="number" min="1" value={notePage} onChange={(event) => setNotePage(event.target.value)} placeholder="任意" /></label><label>章<input className="input-control" value={noteChapter} maxLength={120} onChange={(event) => setNoteChapter(event.target.value)} placeholder="任意" /></label><button className="secondary-button" type="submit"><Plus size={16} />メモを追加</button></div>
            </form>
            <div className="note-list">
              {record.notes.map((note) => <article className="note-item" key={note.id}>
                <div className="note-item-meta"><span className="note-kind">{note.kind}</span><span>{formatDate(note.createdAt)}</span></div>
                <textarea className="input-control note-edit" aria-label="メモ本文" value={note.body} maxLength={5000} onChange={(event) => updateNote(note, { body: event.target.value })} />
                <div className="note-fields">
                  <label>種類<select className="input-control" value={note.kind} onChange={(event) => updateNote(note, { kind: event.target.value as NoteKind })}>{noteKinds.map((kind) => <option key={kind}>{kind}</option>)}</select></label>
                  <label>ページ<input className="input-control" type="number" min="1" value={note.page ?? ""} onChange={(event) => updateNote(note, { page: event.target.value ? Number(event.target.value) : undefined })} /></label>
                  <label>章<input className="input-control" maxLength={120} value={note.chapter ?? ""} onChange={(event) => updateNote(note, { chapter: event.target.value || undefined })} /></label>
                </div>
                <div className="note-item-footer"><span>{[note.page ? `p. ${note.page}` : "", note.chapter].filter(Boolean).join(" ・ ")}</span><button className="quiet-danger" onClick={() => updateRecord(record.id, { notes: record.notes.filter((item) => item.id !== note.id) })}><Trash2 size={14} />削除</button></div>
              </article>)}
              {!record.notes.length && <p className="muted-copy">まだメモはありません。</p>}
            </div>
          </section>

          <section className="detail-section">
            <header className="detail-section-heading"><div><h2>印象に残ったフレーズ</h2><p>引用は1件500文字まで。ページ番号や自分のコメントも残せます。</p></div><span className="section-count">{record.quotes.length}</span></header>
            <form className="stack-form quote-form" onSubmit={addQuote}>
              <label>フレーズ<textarea className="input-control textarea" value={quoteBody} maxLength={500} onChange={(event) => setQuoteBody(event.target.value)} rows={3} placeholder="本からの引用は500文字以内" required /></label>
              <div className="note-fields"><label>ページ<input className="input-control" type="number" min="1" value={quotePage} onChange={(event) => setQuotePage(event.target.value)} placeholder="任意" /></label><label>自分のコメント<input className="input-control" value={quoteComment} maxLength={500} onChange={(event) => setQuoteComment(event.target.value)} placeholder="任意" /></label><button className="secondary-button" type="submit"><Quote size={15} />保存</button></div>
            </form>
            <div className="note-list">
              {record.quotes.map((quote) => <article className="quote-item" key={quote.id}>
                <textarea className="input-control note-edit" aria-label="フレーズ本文" value={quote.body} maxLength={500} onChange={(event) => updateQuote(quote, { body: event.target.value })} />
                <div className="note-fields">
                  <label>ページ<input className="input-control" type="number" min="1" value={quote.page ?? ""} onChange={(event) => updateQuote(quote, { page: event.target.value ? Number(event.target.value) : undefined })} /></label>
                  <label>自分のコメント<input className="input-control" maxLength={500} value={quote.comment ?? ""} onChange={(event) => updateQuote(quote, { comment: event.target.value || undefined })} /></label>
                </div>
                <div className="note-item-footer"><span>{quote.page ? `p. ${quote.page}` : ""}{quote.comment ? ` ・ ${quote.comment}` : ""}</span><button className="quiet-danger" onClick={() => updateRecord(record.id, { quotes: record.quotes.filter((item) => item.id !== quote.id) })}><Trash2 size={14} />削除</button></div>
              </article>)}
              {!record.quotes.length && <p className="muted-copy">まだフレーズはありません。</p>}
            </div>
          </section>
        </div>

        <aside className="detail-secondary">
          <section className="detail-section tags-section">
            <header className="detail-section-heading"><div><h2>タグ</h2><p>自分の読書テーマで整理する。</p></div></header>
            <form className="tag-form" onSubmit={addTag}><input className="input-control" value={tagInput} maxLength={30} onChange={(event) => setTagInput(event.target.value)} placeholder="タグを追加" /><button className="secondary-button" type="submit" aria-label="タグを追加"><Plus size={16} /></button></form>
            <div className="tag-list">{record.tags.map((tag) => <span className="tag-chip removable" key={tag}>{tag}<button aria-label={`${tag}タグを削除`} onClick={() => updateRecord(record.id, { tags: record.tags.filter((item) => item !== tag) })}>×</button></span>)}{!record.tags.length && <p className="muted-copy">タグはまだありません。</p>}</div>
          </section>

          <section className="detail-section source-section">
            <h2>書籍情報</h2>
            <dl className="book-facts">
              {record.book.publisher && <div><dt>出版社</dt><dd>{record.book.publisher}</dd></div>}
              {record.book.publishedDate && <div><dt>出版日</dt><dd>{record.book.publishedDate}</dd></div>}
              {record.book.pageCount && <div><dt>ページ</dt><dd>{record.book.pageCount}ページ</dd></div>}
              {record.book.isbn13 && <div><dt>ISBN-13</dt><dd>{record.book.isbn13}</dd></div>}
              {record.book.isbn10 && <div><dt>ISBN-10</dt><dd>{record.book.isbn10}</dd></div>}
              {record.book.categories.map((category) => <div key={category}><dt>ジャンル</dt><dd>{category}</dd></div>)}
            </dl>
            {record.book.description && <details className="book-description"><summary>書籍概要を読む</summary><p>{record.book.description}</p></details>}
          </section>

          <div className="private-notice"><Check size={15} />読書メモと感想は本人のみが見られます。</div>
          {savedMessage && <p className="inline-message success" role="status">{savedMessage}</p>}
          <button className="quiet-danger delete-book" onClick={deleteBook}><Trash2 size={15} />本棚から削除</button>
        </aside>
      </div>
    </div>
  );
}
