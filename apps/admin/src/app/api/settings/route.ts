import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@articless/db";
import bcrypt from "bcryptjs";

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { tagline, aboutText, socialLinks, currentPassword, newPassword } = body;

  // Handle password change
  if (newPassword) {
    if (!currentPassword) {
      return NextResponse.json({ error: "Current password required" }, { status: 400 });
    }
    const user = await prisma.adminUser.findUnique({
      where: { email: session.user?.email ?? "" },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match) return NextResponse.json({ error: "Current password incorrect" }, { status: 400 });

    const hash = await bcrypt.hash(newPassword, 10);
    await prisma.adminUser.update({
      where: { id: user.id },
      data: { passwordHash: hash },
    });
  }

  const settings = await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
      tagline: tagline ?? "Written by Marv.",
      aboutText: aboutText ?? "",
      socialLinks: socialLinks ?? {},
    },
    update: {
      ...(tagline !== undefined && { tagline }),
      ...(aboutText !== undefined && { aboutText }),
      ...(socialLinks !== undefined && { socialLinks }),
    },
  });

  return NextResponse.json(settings);
}
