import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@articless/db";
import { slugify } from "@/lib/utils";

interface Params {
  params: { id: string };
}

export async function PATCH(req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name } = await req.json();
  const tag = await prisma.tag.update({
    where: { id: params.id },
    data: { name: name.trim(), slug: slugify(name) },
  });

  return NextResponse.json(tag);
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.tag.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
