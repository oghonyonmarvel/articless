import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@articless/db";
import { ArticleEditor } from "@/components/articles/ArticleEditor";

export const metadata: Metadata = { title: "Edit Article" };

interface Props {
  params: { id: string };
}

export default async function EditArticlePage({ params }: Props) {
  const [article, categories, tags] = await Promise.all([
    prisma.article.findUnique({
      where: { id: params.id },
      include: { category: true, tags: { include: { tag: true } } },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!article) notFound();

  const serialized = {
    ...article,
    publishedAt: article.publishedAt?.toISOString() ?? null,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
    tags: article.tags.map((t) => t.tag),
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink mb-8">Edit Article</h1>
      <ArticleEditor article={serialized} categories={categories} tags={tags} />
    </div>
  );
}
