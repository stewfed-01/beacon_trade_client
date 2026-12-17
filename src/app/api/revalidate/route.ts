import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "https://beacon-trade-server.vercel.app",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Credentials": "true",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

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
      pathsToRevalidate.push("/products", "/beacon-trade", "/beacon-trade-india", "/brands", "/projects", "/services", "/services/interior", "/services/exterior");
    }

    for (const p of pathsToRevalidate) {
      try {
        revalidatePath(p);
      } catch (e) {
        console.warn(`[Revalidation] Failed to revalidate path ${p}:`, e);
      }
    }

    return NextResponse.json(
      {
        success: true,
        revalidated: pathsToRevalidate,
        timestamp: new Date().toISOString(),
      },
      { headers: CORS_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Revalidation failed" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
