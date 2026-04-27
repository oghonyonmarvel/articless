import type { Metadata } from "next";
import { prisma } from "@articless/db";
import { SettingsForm } from "@/components/settings/SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-ink mb-8">Site Settings</h1>
      <SettingsForm
        settings={{
          tagline: settings?.tagline ?? "Written by Marv.",
          aboutText: settings?.aboutText ?? "",
          socialLinks: (settings?.socialLinks as Record<string, string>) ?? {},
        }}
      />
    </div>
  );
}
