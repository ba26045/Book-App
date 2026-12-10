export interface RecommendationHistoryEntry {
  title: string;
  authors: string[];
  categories: string[];
  tags: string[];
  rating?: number;
}

export interface BookRecommendation {
  title: string;
  authors: string[];
  reason: string;
}
