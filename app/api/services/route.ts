import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { listServicesCached, listPackagesCached } from "@lib/cache";

export const revalidate = 60;

export async function GET(req: NextRequest) {
  const includePackages = req.nextUrl.searchParams.get("include") === "packages";

  try {
    const allServices = await listServicesCached();
    const allPkgs = await listPackagesCached();

    if (includePackages) {
      const result = allServices.map((svc) => ({
        ...svc,
        packages: allPkgs.filter((p) => p.serviceId === svc.id),
      }));
      return NextResponse.json(result, {
        headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
      });
    }

    const priceMap = new Map<string, string>();
    for (const pkg of allPkgs) {
      const cur = priceMap.get(pkg.serviceId);
      if (cur === undefined || parseFloat(pkg.price) < parseFloat(cur)) {
        priceMap.set(pkg.serviceId, pkg.price);
      }
    }

    const result = allServices.map((svc) => ({
      ...svc,
      packages: allPkgs.filter((p) => p.serviceId === svc.id),
      startingPrice: priceMap.get(svc.id) ?? null,
    }));

    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (err) {
    console.error("Services API error:", err);
    return NextResponse.json([], { status: 200 });
  }
}
