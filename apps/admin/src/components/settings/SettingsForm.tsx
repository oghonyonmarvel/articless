"use client";

import { useState } from "react";

interface Props {
  settings: {
    tagline: string;
    aboutText: string;
    socialLinks: Record<string, string>;
  };
}

export function SettingsForm({ settings }: Props) {
  const [tagline, setTagline] = useState(settings.tagline);
  const [aboutText, setAboutText] = useState(settings.aboutText);
  const [socialLinks, setSocialLinks] = useState(settings.socialLinks);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tagline,
        aboutText,
        socialLinks,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      }),
    });

    setSaving(false);
    if (res.ok) {
      setMessage("Settings saved.");
      setCurrentPassword("");
      setNewPassword("");
    } else {
      const err = await res.json();
      setMessage(err.error ?? "Failed to save.");
    }
  };

  const updateSocialLink = (key: string, value: string) => {
    setSocialLinks((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <form onSubmit={handleSave} className="max-w-xl space-y-8">
      {/* Site tagline */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-widest text-ink-muted mb-2">
          Site Tagline
        </label>
        <input
          type="text"
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
        />
      </div>

      {/* About text */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-widest text-ink-muted mb-2">
          About Text
        </label>
        <textarea
          value={aboutText}
          onChange={(e) => setAboutText(e.target.value)}
          rows={8}
          className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink resize-y"
        />
      </div>

      {/* Social links */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
          Social Links
        </p>
        <div className="space-y-3">
          {["twitter", "portfolio", "linkedin", "github"].map((key) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-sm text-ink-muted capitalize w-20">{key}</span>
              <input
                type="url"
                value={socialLinks[key] ?? ""}
                onChange={(e) => updateSocialLink(key, e.target.value)}
                placeholder={`https://${key}.com/…`}
                className="flex-1 rounded-md border border-border px-3 py-1.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Password change */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted mb-3">
          Change Password
        </p>
        <div className="space-y-3">
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            autoComplete="current-password"
            className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password"
            autoComplete="new-password"
            className="w-full rounded-md border border-border px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-ink px-6 py-2 text-sm font-medium text-surface hover:bg-ink-subtle disabled:opacity-50 transition-colors"
        >
          {saving ? "Saving…" : "Save Settings"}
        </button>
        {message && (
          <p className="text-sm text-ink-muted">{message}</p>
        )}
      </div>
    </form>
  );
}
