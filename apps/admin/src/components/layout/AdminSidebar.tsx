"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const NAV = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/articles", label: "Articles" },
  { href: "/dashboard/tags", label: "Tags" },
  { href: "/dashboard/settings", label: "Settings" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <aside className="w-56 shrink-0 border-r border-border bg-surface-overlay flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-border">
        <span className="font-bold text-lg text-ink">Articless</span>
        <span className="block text-xs text-ink-muted mt-0.5">Admin</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4" aria-label="Admin navigation">
        <ul className="space-y-0.5" role="list">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(item.href, item.exact)
                    ? "bg-surface-raised text-ink"
                    : "text-ink-muted hover:bg-surface-raised hover:text-ink"
                }`}
                aria-current={isActive(item.href, item.exact) ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Sign out */}
      <div className="px-3 py-4 border-t border-border">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface-raised hover:text-ink transition-colors"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
