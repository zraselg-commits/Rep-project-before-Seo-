import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { requireAdmin } from "@lib/auth";
import { updateTeamMember, deleteTeamMember, FSTeamMember } from "@lib/firestore";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });
  try {
    const body = await req.json() as Partial<FSTeamMember>;
    if (body.name && !body.avatar) body.avatar = body.name.substring(0, 2).toUpperCase();
    const updated = await updateTeamMember(params.id, body);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    revalidateTag("team");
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
    await deleteTeamMember(params.id);
    revalidateTag("team");
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
