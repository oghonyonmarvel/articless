import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@articless/db";
import { slugify, calculateReadTime } from "@/lib/utils";

interface Params {
  params: { id: string };
}

export async function PATCH(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    title, content, excerpt, coverImage, categoryId, tagIds,
    featured, status, metaTitle, metaDesc, slug: customSlug,
  } = body;

  const existing = await prisma.article.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const wasPublished = existing.status === "PUBLISHED";
  const isPublishing = status === "PUBLISHED" && !wasPublished;

  const slug = customSlug || (title ? slugify(title) : existing.slug);
  const readTime = content ? calculateReadTime(content) : existing.readTime;

  const article = await prisma.article.update({
    where: { id: params.id },
    data: {
      ...(title && { title }),
      slug,
      ...(content && { content, readTime }),
      excerpt: excerpt ?? existing.excerpt,
      coverImage: coverImage ?? existing.coverImage,
      ...(categoryId && { categoryId }),
      featured: featured ?? existing.featured,
      status: status ?? existing.status,
      metaTitle: metaTitle ?? existing.metaTitle,
      metaDesc: metaDesc ?? existing.metaDesc,
      publishedAt: isPublishing ? new Date() : existing.publishedAt,
      ...(tagIds !== undefined && {
        tags: {
          deleteMany: {},
          create: tagIds.map((tagId: string) => ({ tagId })),
        },
      }),
    },
  });

  return NextResponse.json(article);
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.article.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
