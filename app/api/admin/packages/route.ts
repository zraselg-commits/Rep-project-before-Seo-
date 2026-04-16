import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { requireAdmin } from "@lib/auth";
import { listPackages, createPackage } from "@lib/firestore";

export async function GET(req: NextRequest) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });

  try {
    const serviceId = req.nextUrl.searchParams.get("serviceId") ?? undefined;
    return NextResponse.json(await listPackages(serviceId));
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });

  const body = await req.json().catch(() => null);
  if (!body?.serviceId || !body?.name || !body?.tier) {
    return NextResponse.json({ error: "serviceId, name, and tier are required" }, { status: 400 });
  }

  try {
    const pkg = await createPackage({
      serviceId:    body.serviceId,
      name:         body.name,
      tier:         body.tier,
      price:        String(body.price ?? "0"),
      features:     Array.isArray(body.features) ? body.features : [],
      deliveryDays: Number(body.deliveryDays ?? 7),
      revisions:    body.revisions ?? null,
      isPopular:    body.isPopular ?? false,
    });
    revalidateTag("services");
    revalidatePath("/services");
    revalidatePath("/");
    return NextResponse.json(pkg, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
