"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookMarked, BookOpen, ChartNoAxesColumn, House, Search, UserRound } from "lucide-react";
import { useLibrary } from "@/components/LibraryProvider";
import { AppOpeningAnimation } from "@/components/AppOpeningAnimation";

const navigation = [
  { href: "/", label: "ホーム", icon: House },
  { href: "/search", label: "本を検索", icon: Search },
  { href: "/bookshelf", label: "本棚", icon: BookMarked },
  { href: "/statistics", label: "読書統計", icon: ChartNoAxesColumn },
  { href: "/profile", label: "プロフィール", icon: UserRound }
];

export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, message, ready } = useLibrary();
  const initialPathname = useRef(pathname);
  const hasNavigated = useRef(false);
  const openingStarted = useRef(false);
  const [openingVisible, setOpeningVisible] = useState(false);
  const selectedNavigation = navigation.find((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );

  useEffect(() => {
    if (pathname !== initialPathname.current) hasNavigated.current = true;

    if (openingVisible && pathname !== "/") {
      setOpeningVisible(false);
      return;
    }

    if (
      initialPathname.current === "/" &&
      pathname === "/" &&
      ready &&
      !hasNavigated.current &&
      !openingStarted.current
    ) {
      openingStarted.current = true;
      setOpeningVisible(true);
    }
  }, [openingVisible, pathname, ready]);

  return (
    <div className="app-frame">
      <a className="skip-link" href="#main-content">本文へスキップ</a>
      {openingVisible && <AppOpeningAnimation onFinished={() => setOpeningVisible(false)} />}
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Hon ホーム">
          <span className="brand-mark">H</span>
          <span>Hon</span>
        </Link>
        <nav className="side-nav" aria-label="メインナビゲーション">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
                <Icon size={19} strokeWidth={1.8} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="local-save"><span className="save-dot" />このブラウザーに保存</div>
          <Link className="profile-link" href="/profile">
            <span className="avatar">{profile.displayName.slice(0, 1)}</span>
            <span className="profile-meta"><strong>{profile.displayName}</strong><small>マイライブラリ</small></span>
          </Link>
        </div>
      </aside>

      <div className="main-column">
        <header className="mobile-header">
          <Link className="brand" href="/">
            <span className="brand-mark">H</span>
            <span>Hon</span>
          </Link>
          <span className="mobile-page-title">{selectedNavigation?.label ?? title}</span>
          <Link className="mobile-profile" href="/profile" aria-label="プロフィール">
            <span className="avatar">{profile.displayName.slice(0, 1)}</span>
          </Link>
        </header>
        {ready && message && <div className="app-message" role="status">{message}</div>}
        <main id="main-content" className="main-content" tabIndex={-1}>{children}</main>
      </div>

      <nav className="mobile-nav" aria-label="メインナビゲーション">
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={`mobile-nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
              <Icon size={20} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
