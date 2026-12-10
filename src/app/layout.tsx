import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { LibraryProvider } from "@/components/LibraryProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hon — 読書の記録",
  description: "本と、そこから得た気づきを自分の本棚に記録する。",
  applicationName: "Hon"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        <LibraryProvider>
          <AppShell title="Hon">{children}</AppShell>
        </LibraryProvider>
      </body>
    </html>
  );
}
