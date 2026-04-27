import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database…");

  // Admin user — credentials come from .env
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!adminEmail || !adminPasswordHash) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD_HASH must be set in .env");
  }
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminPasswordHash },
    create: { email: adminEmail, passwordHash: adminPasswordHash },
  });

  // Site settings
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      tagline: "Written by Marv.",
      aboutText: "Marv is a designer and writer exploring the intersection of craft, technology, and expression.",
      socialLinks: { twitter: "", portfolio: "" },
    },
  });

  // Categories
  const design = await prisma.category.upsert({
    where: { slug: "design" },
    update: {},
    create: { name: "Design", slug: "design" },
  });

  const craft = await prisma.category.upsert({
    where: { slug: "craft" },
    update: {},
    create: { name: "Craft", slug: "craft" },
  });

  // Tags
  const tags = await Promise.all(
    ["Motion", "Typography", "Process", "Tools", "Reflection"].map((name) =>
      prisma.tag.upsert({
        where: { slug: name.toLowerCase() },
        update: {},
        create: { name, slug: name.toLowerCase() },
      })
    )
  );

  // Sample article
  await prisma.article.upsert({
    where: { slug: "on-the-art-of-slow-design" },
    update: {},
    create: {
      title: "On the Art of Slow Design",
      slug: "on-the-art-of-slow-design",
      excerpt: "A meditation on restraint, deliberateness, and why the best design decisions are never rushed.",
      content: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Good design is rarely fast. The decisions that stand the test of time — the ones that feel inevitable in retrospect — are almost always the product of slow, deliberate consideration.",
              },
            ],
          },
          {
            type: "heading",
            attrs: { level: 2 },
            content: [{ type: "text", text: "Restraint as a discipline" }],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "The hardest part of design is not adding things — it is resisting the urge to. Every element you remove is a decision that took courage.",
              },
            ],
          },
        ],
      },
      status: "PUBLISHED",
      featured: true,
      readTime: 4,
      publishedAt: new Date(),
      categoryId: design.id,
      tags: {
        create: [{ tagId: tags[2].id }, { tagId: tags[4].id }],
      },
    },
  });

  console.log("Done.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
