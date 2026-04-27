"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";

interface Article {
  id: string;
  title: string;
  status: string;
  category: { name: string };
  createdAt: Date;
  publishedAt: Date | null;
}

interface Props {
  articles: Article[];
}

export function ArticleTable({ articles }: Props) {
  const router = useRouter();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  const filtered = articles.filter((a) => {
    const matchesSearch = a.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    await fetch(`/api/articles/${deleteId}`, { method: "DELETE" });
    setDeleting(false);
    setDeleteId(null);
    router.refresh();
  };

  return (
    <>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="search"
          placeholder="Search articles…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-md border border-border bg-surface-overlay px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
        />
        <div className="flex gap-1">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-sm rounded-md font-medium transition-colors ${
                statusFilter === s
                  ? "bg-ink text-surface"
                  : "border border-border text-ink-muted hover:text-ink"
              }`}
            >
              {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-10 text-center text-ink-muted text-sm">
            No articles found.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-surface-raised border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-ink-muted text-xs uppercase tracking-wider">Title</th>
                <th className="px-4 py-3 text-left font-semibold text-ink-muted text-xs uppercase tracking-wider hidden md:table-cell">Category</th>
                <th className="px-4 py-3 text-left font-semibold text-ink-muted text-xs uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-ink-muted text-xs uppercase tracking-wider hidden sm:table-cell">Updated</th>
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((article) => (
                <tr key={article.id} className="bg-surface-overlay hover:bg-surface-raised transition-colors">
                  <td className="px-4 py-3 font-medium text-ink truncate max-w-xs">
                    {article.title}
                  </td>
                  <td className="px-4 py-3 text-ink-muted hidden md:table-cell">
                    {article.category.name}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        article.status === "PUBLISHED"
                          ? "bg-green-50 text-green-700"
                          : "bg-surface-raised text-ink-muted"
                      }`}
                    >
                      {article.status === "PUBLISHED" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-muted hidden sm:table-cell">
                    {new Date(article.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <Link
                        href={`/dashboard/articles/${article.id}/edit`}
                        className="text-xs text-ink-muted hover:text-ink transition-colors"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => setDeleteId(article.id)}
                        className="text-xs text-danger hover:opacity-70 transition-opacity"
                        aria-label={`Delete ${article.title}`}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmationDialog
        open={!!deleteId}
        title="Delete article?"
        description="This action cannot be undone. The article will be permanently deleted."
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        danger
      />
    </>
  );
}
