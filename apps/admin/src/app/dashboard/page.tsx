import type { Metadata } from "next";
import { prisma } from "@articless/db";
import { StatsCard } from "@/components/dashboard/StatsCard";
import Link from "next/link";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [total, published, drafts, recentArticles] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.article.count({ where: { status: "DRAFT" } }),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 5,
      select: { id: true, title: true, slug: true, publishedAt: true },
    }),
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-2xl font-bold text-ink">Overview</h1>
        <Link
          href="/dashboard/articles/new"
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-surface hover:bg-ink-subtle transition-colors"
        >
          + New Article
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-12">
        <StatsCard label="Total Articles" value={total} />
        <StatsCard label="Published" value={published} />
        <StatsCard label="Drafts" value={drafts} />
      </div>

      {/* Recent articles */}
      <div>
        <h2 className="text-sm font-semibold text-ink-muted uppercase tracking-widest mb-4">
          Recent Articles
        </h2>
        <div className="rounded-lg border border-border overflow-hidden">
          {recentArticles.length === 0 ? (
            <div className="px-6 py-8 text-center text-ink-muted text-sm">
              No articles yet.{" "}
              <Link href="/dashboard/articles/new" className="underline text-ink">
                Write your first one →
              </Link>
            </div>
          ) : (
            <ul>
              {recentArticles.map((article, i) => (
                <li
                  key={article.id}
                  className={`flex items-center justify-between px-6 py-4 ${
                    i !== recentArticles.length - 1 ? "border-b border-border" : ""
                  }`}
                >
                  <span className="text-sm font-medium text-ink truncate mr-4">
                    {article.title}
                  </span>
                  <Link
                    href={`/dashboard/articles/${article.id}/edit`}
                    className="shrink-0 text-xs text-ink-muted hover:text-ink transition-colors"
                  >
                    Edit →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
