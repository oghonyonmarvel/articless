// ─── Article Types ────────────────────────────────────────────────────────────

export type ArticleStatus = "DRAFT" | "PUBLISHED";

export interface ArticleCard {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  status: ArticleStatus;
  featured: boolean;
  readTime: number;
  publishedAt: string | null;
  category: Category;
  tags: Tag[];
}

export interface ArticleFull extends ArticleCard {
  content: Record<string, unknown>; // TipTap JSON
  metaTitle: string | null;
  metaDesc: string | null;
}

// ─── Category / Tag ──────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

// ─── Site Settings ────────────────────────────────────────────────────────────

export interface SiteSettings {
  tagline: string;
  aboutText: string;
  socialLinks: {
    twitter?: string;
    portfolio?: string;
    linkedin?: string;
    [key: string]: string | undefined;
  };
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  totalViews: number;
  viewsThisWeek: number;
  mostReadArticle: Pick<ArticleCard, "id" | "title" | "slug"> | null;
}
