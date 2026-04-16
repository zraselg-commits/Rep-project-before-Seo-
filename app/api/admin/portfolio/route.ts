import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { requireAdmin } from "@lib/auth";
import {
  listPortfolio,
  createPortfolioItem,
  FSPortfolioItem,
} from "@lib/firestore";

export async function GET(req: NextRequest) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });
  try {
    return NextResponse.json(await listPortfolio(false));
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });
  try {
    const body = await req.json() as Partial<FSPortfolioItem>;
    const item = await createPortfolioItem({
      category:       body.category ?? "Web",
      title:          body.title ?? "",
      title_bn:       body.title_bn,
      tagline:        body.tagline ?? "",
      tagline_bn:     body.tagline_bn,
      description:    body.description ?? "",
      description_bn: body.description_bn,
      image:          body.image ?? "",
      tags:           body.tags ?? [],
      metric:         body.metric ?? "",
      metric_bn:      body.metric_bn,
      features:       body.features ?? [],
      features_bn:    body.features_bn ?? [],
      year:           body.year ?? String(new Date().getFullYear()),
      liveUrl:        body.liveUrl,
      active:         body.active !== false,
      order:          body.order ?? 999,
    });
    revalidateTag("portfolio");
    revalidatePath("/portfolio");
    revalidatePath("/");
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
