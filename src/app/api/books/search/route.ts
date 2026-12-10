import { NextRequest, NextResponse } from "next/server";
import type { GoogleBookResult } from "@/lib/types";

interface GoogleBooksResponse {
  totalItems?: number;
  items?: {
    id: string;
    volumeInfo?: {
      title?: string;
      subtitle?: string;
      authors?: string[];
      publisher?: string;
      publishedDate?: string;
      pageCount?: number;
      description?: string;
      categories?: string[];
      industryIdentifiers?: { type: string; identifier: string }[];
      imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    };
  }[];
}

function googleBookResult(item: NonNullable<GoogleBooksResponse["items"]>[number]): GoogleBookResult | null {
  const info = item.volumeInfo;
  if (!info?.title) return null;

  const identifiers = info.industryIdentifiers ?? [];
  const image = info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail;

  return {
    volumeId: item.id,
    title: info.title,
    subtitle: info.subtitle,
    authors: info.authors ?? [],
    publisher: info.publisher,
    publishedDate: info.publishedDate,
    isbn10: identifiers.find((identifier) => identifier.type === "ISBN_10")?.identifier,
    isbn13: identifiers.find((identifier) => identifier.type === "ISBN_13")?.identifier,
    pageCount: info.pageCount,
    description: info.description?.slice(0, 20_000),
    categories: info.categories ?? [],
    coverUrl: image?.replace(/^http:/, "https:")
  };
}

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const query = rawQuery.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  const startIndex = Number(request.nextUrl.searchParams.get("startIndex") ?? "0");

  if (!query || query.length > 200) {
    return NextResponse.json({ error: "検索語を1〜200文字で入力してください。" }, { status: 400 });
  }
  if (!Number.isInteger(startIndex) || startIndex < 0 || startIndex > 1000) {
    return NextResponse.json({ error: "検索ページの指定が正しくありません。" }, { status: 400 });
  }

  const params = new URLSearchParams({
    q: query,
    maxResults: "20",
    startIndex: String(startIndex),
    printType: "books",
    orderBy: "relevance"
  });
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    params.set("key", process.env.GOOGLE_BOOKS_API_KEY);
  }

  try {
    const response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 900 }
    });

    if (!response.ok) {
      console.error("Google Books search failed with status", response.status);
      const errorMessage = response.status === 429
        ? process.env.GOOGLE_BOOKS_API_KEY
          ? "検索サービスが混み合っています。時間をおいて再検索してください。"
          : "Google Books APIの利用上限に達しました。時間をおくか、APIキーを設定してください。"
        : "書籍情報サービスに接続できませんでした。時間をおいて再検索してください。";
      return NextResponse.json(
        { error: errorMessage },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const data = (await response.json()) as GoogleBooksResponse;
    const results = (data.items ?? [])
      .map(googleBookResult)
      .filter((book): book is GoogleBookResult => book !== null);

    return NextResponse.json({
      items: results,
      totalItems: data.totalItems ?? 0,
      startIndex
    });
  } catch (error) {
    console.error("Google Books search request could not be completed", error);
    return NextResponse.json(
      { error: "書籍情報サービスに接続できませんでした。ネットワークを確認して再検索してください。" },
      { status: 502 }
    );
  }
}
