import type { ReadingRecord, UserProfile } from "@/lib/types";
import { migrateLegacyBooks } from "@/lib/migration";

const RECORDS_KEY = "hon-library-v2";
const LEGACY_KEY = "hon-books";
const PROFILE_KEY = "hon-profile-v1";

export interface StoredLibrary {
  records: ReadingRecord[];
  profile: UserProfile;
  migrated: boolean;
}

const defaultProfile: UserProfile = {
  displayName: "読書家",
  username: "reader",
  bio: ""
};

function parseProfile(value: string | null): UserProfile {
  if (!value) return defaultProfile;
  const parsed: unknown = JSON.parse(value);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("保存されたプロフィールの形式が正しくありません。");
  }
  const profile = parsed as Partial<UserProfile>;
  return {
    displayName: typeof profile.displayName === "string" ? profile.displayName : defaultProfile.displayName,
    username: typeof profile.username === "string" ? profile.username : defaultProfile.username,
    bio: typeof profile.bio === "string" ? profile.bio : defaultProfile.bio
  };
}

export function loadLibrary(): StoredLibrary {
  const stored = localStorage.getItem(RECORDS_KEY);
  if (stored) {
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("保存された本棚データの形式が正しくありません。");
    return {
      records: parsed as ReadingRecord[],
      profile: parseProfile(localStorage.getItem(PROFILE_KEY)),
      migrated: false
    };
  }

  const legacy = localStorage.getItem(LEGACY_KEY);
  const records = legacy ? migrateLegacyBooks(JSON.parse(legacy)) : [];
  return {
    records,
    profile: parseProfile(localStorage.getItem(PROFILE_KEY)),
    migrated: records.length > 0
  };
}

export function saveLibrary(records: ReadingRecord[], profile: UserProfile): void {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}
