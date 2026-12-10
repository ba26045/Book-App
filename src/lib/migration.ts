import type {
  BookMetadata,
  OwnershipType,
  ReadingRecord,
  ReadingStatus
} from "@/lib/types";

const legacyStatuses: Record<string, ReadingStatus> = {
  read: "FINISHED",
  reading: "READING",
  want: "WISH"
};

export function migrateLegacyBooks(value: unknown): ReadingRecord[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item): ReadingRecord[] => {
    if (!item || typeof item !== "object") return [];
    const legacy = item as Record<string, unknown>;
    if (typeof legacy.title !== "string" || !legacy.title.trim()) return [];

    const status = legacyStatuses[String(legacy.status)] ?? "UNREAD";
    const book: BookMetadata = {
      id: `legacy-${String(legacy.id ?? crypto.randomUUID())}`,
      title: legacy.title,
      authors: typeof legacy.author === "string" && legacy.author !== "著者未設定" ? [legacy.author] : [],
      publishedDate: typeof legacy.year === "string" && /^\d{4}$/.test(legacy.year) ? legacy.year : undefined,
      description: typeof legacy.description === "string" ? legacy.description : undefined,
      coverUrl: typeof legacy.coverUrl === "string" ? legacy.coverUrl : undefined,
      categories: [],
      source: "legacy"
    };
    const ownership = "NOT_OWNED" satisfies OwnershipType;
    const now = new Date().toISOString();

    return [{
      id: `record-${String(legacy.id ?? crypto.randomUUID())}`,
      book,
      status,
      ownership,
      rating: undefined,
      startedAt: status === "READING" ? now.slice(0, 10) : undefined,
      finishedAt: status === "FINISHED" ? now.slice(0, 10) : undefined,
      addedAt: now,
      updatedAt: now,
      isPublic: false,
      progress: typeof legacy.progress === "number" ? legacy.progress : status === "FINISHED" ? 100 : 0,
      reviewTitle: "",
      review: "",
      spoiler: false,
      notes: [],
      quotes: [],
      tags: []
    }];
  });
}
