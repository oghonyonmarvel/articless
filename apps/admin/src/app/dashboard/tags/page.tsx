import type { Metadata } from "next";
import { prisma } from "@articless/db";
import { TagManager } from "@/components/tags/TagManager";

export const metadata: Metadata = { title: "Tags" };

export default async function TagsPage() {
  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });

  const serialized = tags.map((t) => ({
    ...t,
    articleCount: t._count.articles,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink mb-8">Tags</h1>
      <TagManager tags={serialized} />
    </div>
  );
}
