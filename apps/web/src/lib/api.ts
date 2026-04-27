import type { ArticleCard, ArticleFull, Tag, SiteSettings } from "@articless/types";

const ARTICLES_PER_PAGE = 9;

// ─── Dummy Data ───────────────────────────────────────────────────────────────

const CATEGORY = { id: "1", name: "Technology", slug: "technology" };
const TAGS: Tag[] = [
  { id: "1", name: "Design", slug: "design" },
  { id: "2", name: "Engineering", slug: "engineering" },
  { id: "3", name: "Product", slug: "product" },
];

const DUMMY_ARTICLES: ArticleFull[] = [
  {
    id: "1",
    title: "The Future of Web Development",
    slug: "future-of-web-development",
    excerpt: "A deep dive into where the web is heading — from edge computing to AI-driven interfaces.",
    coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
    status: "PUBLISHED",
    featured: true,
    readTime: 6,
    publishedAt: "2026-04-01T10:00:00.000Z",
    category: CATEGORY,
    tags: [TAGS[0], TAGS[1]],
    content: {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "The web is evolving faster than ever. With the rise of edge computing, server components, and AI-assisted development, we are entering a new era of how software is built and delivered." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Edge Computing Changes Everything" }] },
        { type: "paragraph", content: [{ type: "text", text: "Moving computation closer to the user reduces latency and improves performance dramatically. Frameworks like Next.js are already embracing this shift with their edge runtime support." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "AI-Assisted Development" }] },
        { type: "paragraph", content: [{ type: "text", text: "Tools like GitHub Copilot and Claude Code are not replacing developers — they are amplifying what a single developer can accomplish. The bar for solo founders and small teams has never been higher." }] },
      ],
    },
    metaTitle: "The Future of Web Development | Articless",
    metaDesc: "A deep dive into where the web is heading — from edge computing to AI-driven interfaces.",
  },
  {
    id: "2",
    title: "Designing for Readability",
    slug: "designing-for-readability",
    excerpt: "Typography, spacing, and contrast — the three pillars of content that actually gets read.",
    coverImage: "https://images.unsplash.com/photo-1516414447565-b14be0adf13e?w=800&q=80",
    status: "PUBLISHED",
    featured: false,
    readTime: 4,
    publishedAt: "2026-03-25T10:00:00.000Z",
    category: CATEGORY,
    tags: [TAGS[0]],
    content: {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Great writing deserves great presentation. Too many publications bury their content under poor typographic choices and cluttered layouts." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Type Size and Line Height" }] },
        { type: "paragraph", content: [{ type: "text", text: "A body font size of at least 18px with a line height of 1.6–1.8 is the baseline for comfortable long-form reading. Most sites still get this wrong." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Contrast is Non-Negotiable" }] },
        { type: "paragraph", content: [{ type: "text", text: "WCAG AA contrast ratios (4.5:1 for body text) are not a design constraint — they are a baseline. Aim higher." }] },
      ],
    },
    metaTitle: "Designing for Readability | Articless",
    metaDesc: "Typography, spacing, and contrast — the three pillars of content that actually gets read.",
  },
  {
    id: "3",
    title: "Building a Monorepo That Doesn't Hurt",
    slug: "building-a-monorepo",
    excerpt: "Lessons learned setting up Turborepo, shared packages, and sane dependency management.",
    coverImage: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&q=80",
    status: "PUBLISHED",
    featured: false,
    readTime: 8,
    publishedAt: "2026-03-18T10:00:00.000Z",
    category: CATEGORY,
    tags: [TAGS[1]],
    content: {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Monorepos are powerful but they carry real operational complexity. Here is what I have learned after setting up several of them in production." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Start with Turborepo" }] },
        { type: "paragraph", content: [{ type: "text", text: "Turborepo handles task orchestration and caching. Pair it with npm workspaces and you have a solid foundation without reaching for Nx or Lerna." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Keep Shared Packages Thin" }] },
        { type: "paragraph", content: [{ type: "text", text: "Shared packages should expose types and utilities — not components. Putting UI in a shared package sounds appealing until you realise it couples your apps to a single design system version." }] },
      ],
    },
    metaTitle: "Building a Monorepo That Doesn't Hurt | Articless",
    metaDesc: "Lessons learned setting up Turborepo, shared packages, and sane dependency management.",
  },
  {
    id: "4",
    title: "Product Thinking for Engineers",
    slug: "product-thinking-for-engineers",
    excerpt: "Why the best engineers think about outcomes, not just outputs.",
    coverImage: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&q=80",
    status: "PUBLISHED",
    featured: false,
    readTime: 5,
    publishedAt: "2026-03-10T10:00:00.000Z",
    category: CATEGORY,
    tags: [TAGS[2]],
    content: {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Engineers who only think about implementation are leaving half their value on the table. The best engineers I have worked with obsess over the problem, not the solution." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Ask Why Before How" }] },
        { type: "paragraph", content: [{ type: "text", text: "Before writing a line of code, ask: what outcome does this enable? If you cannot answer that clearly, you are building the wrong thing." }] },
      ],
    },
    metaTitle: "Product Thinking for Engineers | Articless",
    metaDesc: "Why the best engineers think about outcomes, not just outputs.",
  },
  {
    id: "5",
    title: "The Case for Boring Technology",
    slug: "the-case-for-boring-technology",
    excerpt: "Choosing proven tools over shiny ones is an underrated competitive advantage.",
    coverImage: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80",
    status: "PUBLISHED",
    featured: false,
    readTime: 4,
    publishedAt: "2026-03-01T10:00:00.000Z",
    category: CATEGORY,
    tags: [TAGS[1], TAGS[2]],
    content: {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Postgres. React. Node. These technologies are \"boring\" — and that is exactly why you should use them. Boring means predictable. Boring means Stack Overflow answers. Boring means you spend time on your product, not your infrastructure." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Innovation Budget" }] },
        { type: "paragraph", content: [{ type: "text", text: "Every team has a finite capacity for novelty. Spend it on your product differentiator, not on replacing a database that works fine." }] },
      ],
    },
    metaTitle: "The Case for Boring Technology | Articless",
    metaDesc: "Choosing proven tools over shiny ones is an underrated competitive advantage.",
  },
  {
    id: "6",
    title: "Ship It: Overcoming Launch Paralysis",
    slug: "ship-it-launch-paralysis",
    excerpt: "Done is better than perfect — and here is how to actually believe that.",
    coverImage: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80",
    status: "PUBLISHED",
    featured: false,
    readTime: 3,
    publishedAt: "2026-02-20T10:00:00.000Z",
    category: CATEGORY,
    tags: [TAGS[2]],
    content: {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Launch paralysis is the single biggest killer of side projects. The version in your head is always better than the version you ship — and that is fine, because the version you ship is the only one that gets feedback." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Set a Ship Date" }] },
        { type: "paragraph", content: [{ type: "text", text: "Pick a date. Put it on the calendar. Tell someone. Accountability is the fastest cure for perfectionism." }] },
      ],
    },
    metaTitle: "Ship It: Overcoming Launch Paralysis | Articless",
    metaDesc: "Done is better than perfect — and here is how to actually believe that.",
  },
];

function toCard(a: ArticleFull): ArticleCard {
  const { content, metaTitle, metaDesc, ...card } = a;
  return card;
}

// ─── Home ─────────────────────────────────────────────────────────────────────

export async function getHomePageData() {
  const featured = DUMMY_ARTICLES.find((a) => a.featured) ?? null;
  const recent = DUMMY_ARTICLES.filter((a) => !a.featured).slice(0, 6);
  return {
    featured: featured ? toCard(featured) : null,
    recent: recent.map(toCard),
  };
}

// ─── Articles ─────────────────────────────────────────────────────────────────

export async function getArticles({ page = 1, tag }: { page?: number; tag?: string }) {
  let articles = DUMMY_ARTICLES;
  if (tag) articles = articles.filter((a) => a.tags.some((t) => t.slug === tag));
  const total = articles.length;
  const paginated = articles.slice((page - 1) * ARTICLES_PER_PAGE, page * ARTICLES_PER_PAGE);
  return {
    articles: paginated.map(toCard),
    total,
    totalPages: Math.ceil(total / ARTICLES_PER_PAGE),
  };
}

export async function getArticleBySlug(slug: string): Promise<ArticleFull | null> {
  return DUMMY_ARTICLES.find((a) => a.slug === slug) ?? null;
}

export async function getAllArticleSlugs(): Promise<string[]> {
  return DUMMY_ARTICLES.map((a) => a.slug);
}

export async function getRelatedArticles(articleId: string, tagIds: string[]): Promise<ArticleCard[]> {
  return DUMMY_ARTICLES.filter((a) => a.id !== articleId && a.tags.some((t) => tagIds.includes(t.id)))
    .slice(0, 3)
    .map(toCard);
}

// ─── Tags ─────────────────────────────────────────────────────────────────────

export async function getTags(): Promise<Tag[]> {
  return TAGS;
}

// ─── Site Settings ────────────────────────────────────────────────────────────

export async function getSiteSettings(): Promise<SiteSettings> {
  return {
    tagline: "Written by Marv.",
    aboutText: "Marv writes about technology, design, and building things on the internet.",
    socialLinks: {
      twitter: "https://twitter.com/marv",
      portfolio: "https://marv.dev",
    },
  };
}
