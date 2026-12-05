import { NextResponse, type NextRequest } from "next/server";
import { sessionCookie, verifyToken } from "@/lib/admin-auth";

// The personal sign-in link: /admin/go/<token>. Valid link -> session cookie -> dashboard.
// Redirecting straight away keeps the token out of the address bar and the Referer header.
export async function GET(req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const email = verifyToken("link", token);
  const res = NextResponse.redirect(new URL(email ? "/admin" : "/admin/login?link=invalid", req.url));
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  if (email) {
    const c = sessionCookie(email);
    res.cookies.set(c.name, c.value, c.options);
  }
  return res;
}
