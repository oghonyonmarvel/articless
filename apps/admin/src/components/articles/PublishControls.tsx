interface Props {
  onSaveDraft: () => void;
  onPublish: () => void;
  isPublished: boolean;
  loading?: boolean;
}

export function PublishControls({ onSaveDraft, onPublish, isPublished, loading }: Props) {
  return (
    <div className="flex gap-2">
      <button
        onClick={onSaveDraft}
        disabled={loading}
        className="flex-1 rounded-md border border-border py-2 text-sm font-medium text-ink-muted hover:text-ink hover:border-ink transition-colors disabled:opacity-50"
      >
        Save Draft
      </button>
      <button
        onClick={onPublish}
        disabled={loading}
        className="flex-1 rounded-md bg-ink py-2 text-sm font-medium text-surface hover:bg-ink-subtle transition-colors disabled:opacity-50"
      >
        {isPublished ? "Update" : "Publish"}
      </button>
    </div>
  );
}
