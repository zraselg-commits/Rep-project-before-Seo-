import { NextRequest, NextResponse } from "next/server";
import { revalidateTag, revalidatePath } from "next/cache";
import { requireAdmin } from "@lib/auth";
import { listTeam, createTeamMember, FSTeamMember } from "@lib/firestore";

export async function GET(req: NextRequest) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });
  try {
    return NextResponse.json(await listTeam());
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, error, status } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status });
  try {
    const body = await req.json() as Partial<FSTeamMember>;
    const item = await createTeamMember({
      name:       body.name ?? "",
      name_bn:    body.name_bn,
      role:       body.role ?? "",
      role_bn:    body.role_bn,
      avatar:     body.name?.substring(0, 2).toUpperCase() ?? "??",
      avatarUrl:  body.avatarUrl,
      bio:        body.bio,
      bio_bn:     body.bio_bn,
      github:     body.github,
      linkedin:   body.linkedin,
      twitter:    body.twitter,
      order:      body.order ?? 999,
    });
    revalidateTag("team");
    revalidatePath("/");
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
