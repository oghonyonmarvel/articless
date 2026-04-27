"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import CodeBlockExtension from "@tiptap/extension-code-block";
import { slugify, calculateReadTime } from "@/lib/utils";
import { PublishControls } from "./PublishControls";
import { AutosaveIndicator } from "./AutosaveIndicator";
import { ImageUploader } from "./ImageUploader";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";

interface Category {
  id: string;
  name: string;
}
interface Tag {
  id: string;
  name: string;
}
interface ArticleData {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: Record<string, unknown>;
  coverImage: string | null;
  status: string;
  featured: boolean;
  categoryId: string;
  tags: Tag[];
  metaTitle: string | null;
  metaDesc: string | null;
}

interface Props {
  article?: ArticleData;
  categories: Category[];
  tags: Tag[];
}

type SaveStatus = "idle" | "saving" | "saved" | "error";

export function ArticleEditor({ article, categories, tags }: Props) {
  const router = useRouter();
  const isEdit = !!article;

  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugManual, setSlugManual] = useState(false);
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [coverImage, setCoverImage] = useState(article?.coverImage ?? "");
  const [categoryId, setCategoryId] = useState(article?.categoryId ?? categories[0]?.id ?? "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    article?.tags.map((t) => t.id) ?? []
  );
  const [featured, setFeatured] = useState(article?.featured ?? false);
  const [status, setStatus] = useState(article?.status ?? "DRAFT");
  const [metaTitle, setMetaTitle] = useState(article?.metaTitle ?? "");
  const [metaDesc, setMetaDesc] = useState(article?.metaDesc ?? "");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout>>();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Image,
      Placeholder.configure({ placeholder: "Start writing…" }),
      CodeBlockExtension,
    ],
    content: article?.content ?? { type: "doc", content: [] },
  });

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManual && title) {
      setSlug(slugify(title));
    }
  }, [title, slugManual]);

  const buildPayload = useCallback(
    (targetStatus?: string) => ({
      title,
      slug,
      excerpt: excerpt || null,
      coverImage: coverImage || null,
      categoryId,
      tagIds: selectedTags,
      featured,
      status: targetStatus ?? status,
      metaTitle: metaTitle || null,
      metaDesc: metaDesc || null,
      content: editor?.getJSON() ?? {},
    }),
    [title, slug, excerpt, coverImage, categoryId, selectedTags, featured, status, metaTitle, metaDesc, editor]
  );

  const save = useCallback(
    async (targetStatus?: string) => {
      setSaveStatus("saving");
      try {
        const url = isEdit ? `/api/articles/${article.id}` : "/api/articles";
        const method = isEdit ? "PATCH" : "POST";
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload(targetStatus)),
        });
        if (!res.ok) throw new Error();
        setSaveStatus("saved");
        if (!isEdit) {
          const data = await res.json();
          router.push(`/dashboard/articles/${data.id}/edit`);
        }
      } catch {
        setSaveStatus("error");
      }
    },
    [isEdit, article, buildPayload, router]
  );

  // Autosave every 30s on change
  useEffect(() => {
    if (!editor) return;
    const resetTimer = () => {
      clearTimeout(autosaveTimer.current);
      autosaveTimer.current = setTimeout(() => save(), 30_000);
    };
    editor.on("update", resetTimer);
    return () => {
      editor.off("update", resetTimer);
      clearTimeout(autosaveTimer.current);
    };
  }, [editor, save]);

  const handlePublish = async () => {
    setShowPublishConfirm(false);
    await save("PUBLISHED");
    setStatus("PUBLISHED");
  };

  const toggleTag = (id: string) => {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  return (
    <div className="grid lg:grid-cols-[1fr_280px] gap-8 items-start">
      {/* Editor main column */}
      <div className="space-y-4">
        {/* Title */}
        <input
          type="text"
          placeholder="Article title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-3xl font-bold text-ink bg-transparent border-none outline-none placeholder:text-ink-muted resize-none"
        />

        {/* Slug */}
        <div className="flex items-center gap-2 text-sm text-ink-muted">
          <span>/articles/</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => { setSlug(e.target.value); setSlugManual(true); }}
            className="flex-1 border-b border-border bg-transparent text-ink focus:border-ink focus:outline-none py-0.5"
          />
        </div>

        {/* Rich text editor */}
        <div className="rounded-lg border border-border bg-surface-overlay overflow-hidden">
          {/* Toolbar */}
          <EditorToolbar editor={editor} />
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-4 lg:sticky lg:top-6">
        {/* Publish controls */}
        <div className="rounded-lg border border-border bg-surface-overlay p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
              Status
            </span>
            <span
              className={`text-xs font-medium rounded-full px-2 py-0.5 ${
                status === "PUBLISHED"
                  ? "bg-green-50 text-green-700"
                  : "bg-surface-raised text-ink-muted"
              }`}
            >
              {status === "PUBLISHED" ? "Published" : "Draft"}
            </span>
          </div>

          <AutosaveIndicator status={saveStatus} />

          <PublishControls
            onSaveDraft={() => save("DRAFT")}
            onPublish={() => setShowPublishConfirm(true)}
            isPublished={status === "PUBLISHED"}
            loading={saveStatus === "saving"}
          />
        </div>

        {/* Cover image */}
        <div className="rounded-lg border border-border bg-surface-overlay p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">Cover Image</p>
          <ImageUploader value={coverImage} onChange={setCoverImage} />
        </div>

        {/* Excerpt */}
        <div className="rounded-lg border border-border bg-surface-overlay p-4">
          <label className="block text-xs font-semibold uppercase tracking-widest text-ink-muted mb-2">
            Excerpt
          </label>
          <textarea
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={3}
            placeholder="Short description for article cards…"
            className="w-full text-sm text-ink bg-transparent resize-none outline-none placeholder:text-ink-muted"
          />
        </div>

        {/* Category */}
        <div className="rounded-lg border border-border bg-surface-overlay p-4">
          <label className="block text-xs font-semibold uppercase tracking-widest text-ink-muted mb-2">
            Category
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full text-sm text-ink bg-transparent outline-none border-b border-border py-1 focus:border-ink"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Tags */}
        <div className="rounded-lg border border-border bg-surface-overlay p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">Tags</p>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => toggleTag(tag.id)}
                className={`text-xs rounded-full px-2.5 py-1 border transition-colors ${
                  selectedTags.includes(tag.id)
                    ? "border-ink bg-ink text-surface"
                    : "border-border text-ink-muted hover:border-ink hover:text-ink"
                }`}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>

        {/* Featured toggle */}
        <div className="rounded-lg border border-border bg-surface-overlay p-4 flex items-center justify-between">
          <span className="text-sm font-medium text-ink">Featured on Homepage</span>
          <button
            role="switch"
            aria-checked={featured}
            onClick={() => setFeatured((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 ${
              featured ? "bg-ink" : "bg-border"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ${
                featured ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* SEO */}
        <div className="rounded-lg border border-border bg-surface-overlay p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">SEO</p>
          <div>
            <label className="block text-xs text-ink-muted mb-1">Meta Title</label>
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder={title}
              className="w-full text-sm text-ink bg-transparent border-b border-border outline-none py-1 placeholder:text-ink-muted focus:border-ink"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">Meta Description</label>
            <textarea
              value={metaDesc}
              onChange={(e) => setMetaDesc(e.target.value)}
              rows={2}
              placeholder={excerpt}
              className="w-full text-sm text-ink bg-transparent resize-none outline-none placeholder:text-ink-muted"
            />
          </div>
        </div>
      </div>

      <ConfirmationDialog
        open={showPublishConfirm}
        title="Publish article?"
        description="This article will be publicly visible immediately."
        confirmLabel="Publish"
        onConfirm={handlePublish}
        onCancel={() => setShowPublishConfirm(false)}
      />
    </div>
  );
}

// Minimal editor toolbar
function EditorToolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;

  const btn = (label: string, action: () => void, active?: boolean) => (
    <button
      onClick={action}
      className={`px-2 py-1 text-xs rounded transition-colors ${
        active ? "bg-ink text-surface" : "text-ink-muted hover:text-ink hover:bg-surface-raised"
      }`}
      type="button"
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-wrap gap-1 px-4 py-2 border-b border-border">
      {btn("B", () => editor.chain().focus().toggleBold().run(), editor.isActive("bold"))}
      {btn("I", () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"))}
      {btn("H2", () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive("heading", { level: 2 }))}
      {btn("H3", () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive("heading", { level: 3 }))}
      {btn("Quote", () => editor.chain().focus().toggleBlockquote().run(), editor.isActive("blockquote"))}
      {btn("Code", () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive("codeBlock"))}
      {btn("UL", () => editor.chain().focus().toggleBulletList().run(), editor.isActive("bulletList"))}
      {btn("OL", () => editor.chain().focus().toggleOrderedList().run(), editor.isActive("orderedList"))}
      {btn("HR", () => editor.chain().focus().setHorizontalRule().run())}
    </div>
  );
}
