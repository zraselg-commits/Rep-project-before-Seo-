import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { requireAdmin } from "@lib/auth";
import { updatePackage, deletePackage } from "@lib/firestore";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  try {
    const patch: Record<string, unknown> = {};
    if (body.name         !== undefined) patch.name         = body.name;
    if (body.tier         !== undefined) patch.tier         = body.tier;
    if (body.price        !== undefined) patch.price        = String(body.price);
    if (body.features     !== undefined) patch.features     = body.features;
    if (body.deliveryDays !== undefined) patch.deliveryDays = Number(body.deliveryDays);
    if (body.revisions    !== undefined) patch.revisions    = body.revisions;
    if (body.isPopular    !== undefined) patch.isPopular    = body.isPopular;
    const updated = await updatePackage(params.id, patch);
    if (!updated) return NextResponse.json({ error: "Package not found" }, { status: 404 });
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
    await deletePackage(params.id);
    revalidateTag("services");
    revalidatePath("/services");
    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
