import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { paths, path } = body;

    const pathsToRevalidate: string[] = [];

    if (Array.isArray(paths)) {
      pathsToRevalidate.push(...paths.filter((p): p is string => typeof p === "string" && p.startsWith("/")));
    } else if (typeof path === "string" && path.startsWith("/")) {
      pathsToRevalidate.push(path);
    }

    // Always revalidate the main directories if no paths provided
    if (pathsToRevalidate.length === 0) {
      pathsToRevalidate.push("/products", "/beacon-trade", "/beacon-trade-india", "/brands", "/projects");
    }

    for (const p of pathsToRevalidate) {
      try {
        revalidatePath(p);
      } catch (e) {
        console.warn(`[Revalidation] Failed to revalidate path ${p}:`, e);
      }
    }

    return NextResponse.json({
      success: true,
      revalidated: pathsToRevalidate,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Revalidation failed" },
      { status: 500 }
    );
  }
}
