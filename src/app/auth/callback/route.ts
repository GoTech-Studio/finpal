import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

function getSafeRedirectPath(rawNext: string | null, origin: string): string {
  if (!rawNext) return "/espacios";
  if (
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.includes("\\") ||
    /[\x00-\x1F\x7F]/.test(rawNext)
  ) {
    return "/espacios";
  }

  try {
    const resolved = new URL(rawNext, origin);
    if (resolved.origin !== origin) {
      return "/espacios";
    }
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return "/espacios";
  }
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const safeNext = getSafeRedirectPath(searchParams.get("next"), origin);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(new URL(safeNext, origin));
      response.cookies.set("finpal_last_active", Date.now().toString(), {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
      return response;
    }
  }

  return NextResponse.redirect(new URL("/iniciar-sesion?error=Error_de_autenticacion", origin));
}
