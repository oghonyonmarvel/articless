import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@articless/db";
import { ArticleTable } from "@/components/articles/ArticleTable";

export const metadata: Metadata = { title: "Articles" };

interface Props {
  searchParams: { status?: string; q?: string };
}

export default async function ArticlesListPage({ searchParams }: Props) {
  const status = searchParams.status as "DRAFT" | "PUBLISHED" | undefined;
  const q = searchParams.q;

  const articles = await prisma.article.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    },
    include: { category: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-ink">Articles</h1>
        <Link
          href="/dashboard/articles/new"
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-surface hover:bg-ink-subtle transition-colors"
        >
          + New Article
        </Link>
      </div>

      <ArticleTable articles={articles} />
    </div>
  );
}
