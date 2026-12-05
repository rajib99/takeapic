import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, sessionCookie, sessionNeedsRenewal, verifyToken } from "@/lib/admin-auth";

// Sliding admin session: while an admin keeps using the panel, push the cookie's expiry forward
// (at most once a day), so they stay signed in until they press "Sign out".
export function proxy(req: NextRequest) {
  const res = NextResponse.next();
  const token = req.cookies.get(COOKIE)?.value;
  if (sessionNeedsRenewal(token)) {
    const email = verifyToken("session", token);
    if (email) {
      const c = sessionCookie(email);
      res.cookies.set(c.name, c.value, c.options);
    }
  }
  return res;
}

export const config = { matcher: ["/admin", "/admin/((?!go/).*)"] };
