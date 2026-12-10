"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import type {
  BookMetadata,
  ReadingRecord,
  ReadingStatus,
  UserProfile
} from "@/lib/types";
import { loadLibrary, saveLibrary } from "@/lib/storage";
import { normalizedIsbn } from "@/lib/utils";

interface LibraryContextValue {
  records: ReadingRecord[];
  profile: UserProfile;
  ready: boolean;
  message: string;
  addBook: (book: BookMetadata, status?: ReadingStatus) => string | null;
  updateRecord: (id: string, updates: Partial<ReadingRecord>) => void;
  removeRecord: (id: string) => void;
  updateProfile: (profile: UserProfile) => void;
}

const defaultProfile: UserProfile = { displayName: "読書家", username: "reader", bio: "" };
const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<ReadingRecord[]>([]);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [persistenceAvailable, setPersistenceAvailable] = useState(false);

  useEffect(() => {
    try {
      const library = loadLibrary();
      setRecords(library.records);
      setProfile(library.profile);
      setPersistenceAvailable(true);
      if (library.migrated) setMessage("以前の本棚データを引き継ぎました。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "本棚データを読み込めませんでした。");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready || !persistenceAvailable) return;
    try {
      saveLibrary(records, profile);
    } catch (error) {
      setMessage(error instanceof Error ? "保存容量が不足しているため、記録を保存できませんでした。" : "記録を保存できませんでした。");
      setPersistenceAvailable(false);
    }
  }, [records, profile, ready, persistenceAvailable]);

  const addBook = useCallback((book: BookMetadata, status: ReadingStatus = "WISH") => {
    const isbn10 = normalizedIsbn(book.isbn10);
    const isbn13 = normalizedIsbn(book.isbn13);
    const duplicate = records.find((record) =>
      (book.volumeId && record.book.volumeId === book.volumeId)
      || (isbn10 && (isbn10 === normalizedIsbn(record.book.isbn10) || isbn10 === normalizedIsbn(record.book.isbn13)))
      || (isbn13 && (isbn13 === normalizedIsbn(record.book.isbn13) || isbn13 === normalizedIsbn(record.book.isbn10)))
    );
    if (duplicate) return `「${duplicate.book.title}」は、すでに本棚に登録されています。`;

    const now = new Date().toISOString();
    setRecords((current) => [{
      id: crypto.randomUUID(),
      book,
      status,
      ownership: "NOT_OWNED",
      addedAt: now,
      updatedAt: now,
      isPublic: false,
      progress: status === "FINISHED" ? 100 : 0,
      reviewTitle: "",
      review: "",
      spoiler: false,
      notes: [],
      quotes: [],
      tags: []
    }, ...current]);
    setMessage("");
    return null;
  }, [records]);

  const updateRecord = useCallback((id: string, updates: Partial<ReadingRecord>) => {
    setRecords((current) => current.map((record) => record.id === id
      ? { ...record, ...updates, updatedAt: new Date().toISOString() }
      : record));
  }, []);

  const removeRecord = useCallback((id: string) => {
    setRecords((current) => current.filter((record) => record.id !== id));
  }, []);

  const updateProfile = useCallback((value: UserProfile) => {
    setProfile(value);
  }, []);

  const value = useMemo(() => ({
    records, profile, ready, message, addBook, updateRecord, removeRecord, updateProfile
  }), [records, profile, ready, message, addBook, updateRecord, removeRecord, updateProfile]);

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const value = useContext(LibraryContext);
  if (!value) throw new Error("useLibrary must be used within LibraryProvider.");
  return value;
}
