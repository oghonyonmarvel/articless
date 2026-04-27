export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function calculateReadTime(content: Record<string, unknown>): number {
  const text = extractText(content);
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function extractText(node: Record<string, unknown>): string {
  if (node.text) return node.text as string;
  if (node.content) {
    return (node.content as Record<string, unknown>[]).map(extractText).join(" ");
  }
  return "";
}
