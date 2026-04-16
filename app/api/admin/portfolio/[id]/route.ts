import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { requireAdmin } from "@lib/auth";
import { updatePortfolioItem, deletePortfolioItem, FSPortfolioItem } from "@lib/firestore";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });
  try {
    const body = await req.json() as Partial<FSPortfolioItem>;
    const updated = await updatePortfolioItem(params.id, body);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    revalidateTag("portfolio");
    revalidatePath("/portfolio");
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
    await deletePortfolioItem(params.id);
    revalidateTag("portfolio");
    revalidatePath("/portfolio");
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
