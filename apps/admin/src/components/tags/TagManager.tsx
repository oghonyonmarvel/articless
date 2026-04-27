"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";

interface Tag {
  id: string;
  name: string;
  slug: string;
  articleCount: number;
}

interface Props {
  tags: Tag[];
}

export function TagManager({ tags: initialTags }: Props) {
  const router = useRouter();
  const [tags, setTags] = useState(initialTags);
  const [newTagName, setNewTagName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    setLoading(true);
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newTagName }),
    });
    const tag = await res.json();
    setTags((prev) => [...prev, { ...tag, articleCount: 0 }]);
    setNewTagName("");
    setLoading(false);
  };

  const handleRename = async (id: string) => {
    if (!editingName.trim()) return;
    const res = await fetch(`/api/tags/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editingName }),
    });
    const updated = await res.json();
    setTags((prev) => prev.map((t) => (t.id === id ? { ...t, ...updated } : t)));
    setEditingId(null);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await fetch(`/api/tags/${deleteId}`, { method: "DELETE" });
    setTags((prev) => prev.filter((t) => t.id !== deleteId));
    setDeleteId(null);
    router.refresh();
  };

  return (
    <div className="max-w-lg">
      {/* Create */}
      <form onSubmit={handleCreate} className="flex gap-2 mb-8">
        <input
          type="text"
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          placeholder="New tag name"
          className="flex-1 rounded-md border border-border px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
        />
        <button
          type="submit"
          disabled={loading || !newTagName.trim()}
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-surface hover:bg-ink-subtle disabled:opacity-50 transition-colors"
        >
          Add
        </button>
      </form>

      {/* Tag list */}
      <div className="rounded-lg border border-border overflow-hidden divide-y divide-border">
        {tags.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-ink-muted">No tags yet.</div>
        ) : (
          tags.map((tag) => (
            <div key={tag.id} className="flex items-center px-4 py-3 bg-surface-overlay">
              {editingId === tag.id ? (
                <input
                  autoFocus
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onBlur={() => handleRename(tag.id)}
                  onKeyDown={(e) => e.key === "Enter" && handleRename(tag.id)}
                  className="flex-1 text-sm text-ink bg-transparent border-b border-ink outline-none"
                />
              ) : (
                <span className="flex-1 text-sm font-medium text-ink">{tag.name}</span>
              )}
              <span className="text-xs text-ink-muted mr-4">
                {tag.articleCount} article{tag.articleCount !== 1 ? "s" : ""}
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => { setEditingId(tag.id); setEditingName(tag.name); }}
                  className="text-xs text-ink-muted hover:text-ink transition-colors"
                >
                  Rename
                </button>
                <button
                  onClick={() => setDeleteId(tag.id)}
                  className="text-xs text-danger hover:opacity-70 transition-opacity"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmationDialog
        open={!!deleteId}
        title="Delete tag?"
        description="This will remove the tag from all associated articles."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        danger
      />
    </div>
  );
}
