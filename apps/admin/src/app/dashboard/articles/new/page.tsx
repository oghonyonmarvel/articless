import type { Metadata } from "next";
import { prisma } from "@articless/db";
import { ArticleEditor } from "@/components/articles/ArticleEditor";

export const metadata: Metadata = { title: "New Article" };

export default async function NewArticlePage() {
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink mb-8">New Article</h1>
      <ArticleEditor categories={categories} tags={tags} />
    </div>
  );
}
