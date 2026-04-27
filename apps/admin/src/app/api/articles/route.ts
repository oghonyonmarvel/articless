import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@articless/db";
import { slugify, calculateReadTime } from "@/lib/utils";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    title, content, excerpt, coverImage, categoryId, tagIds,
    featured, status, metaTitle, metaDesc, slug: customSlug,
  } = body;

  if (!title || !content || !categoryId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const slug = customSlug || slugify(title);
  const readTime = calculateReadTime(content);

  const article = await prisma.article.create({
    data: {
      title,
      slug,
      content,
      excerpt: excerpt || null,
      coverImage: coverImage || null,
      categoryId,
      featured: featured ?? false,
      status: status ?? "DRAFT",
      metaTitle: metaTitle || null,
      metaDesc: metaDesc || null,
      readTime,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
      tags: {
        create: (tagIds ?? []).map((tagId: string) => ({ tagId })),
      },
    },
  });

  return NextResponse.json(article, { status: 201 });
}
