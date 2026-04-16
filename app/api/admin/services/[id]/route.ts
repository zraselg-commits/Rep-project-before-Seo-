import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { requireAdmin } from "@lib/auth";
import { updateService, deleteService } from "@lib/firestore";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  try {
    const patch: Record<string, unknown> = {};
    if (body.title        !== undefined) patch.title          = body.title;
    if (body.slug         !== undefined) patch.slug           = body.slug;
    if (body.category     !== undefined) patch.category       = body.category;
    if (body.description  !== undefined) patch.description    = body.description;
    if (body.imageUrl     !== undefined) patch.imageUrl       = body.imageUrl;
    if (body.tags         !== undefined) patch.tags           = body.tags;
    if (body.isActive     !== undefined) patch.isActive       = body.isActive;
    const updated = await updateService(params.id, patch);
    if (!updated) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    revalidateTag("services");
    revalidatePath("/services");
    revalidatePath("/");
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });

  try {
    await deleteService(params.id);
    revalidateTag("services");
    revalidatePath("/services");
    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
