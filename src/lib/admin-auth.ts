import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Admin sign-in, two ways:
//  1. An email from the ADMIN_EMAILS env var (set in Vercel) plus ADMIN_SECRET as the password.
//  2. A personal sign-in link (/admin/go/<token>), made on the dashboard. It never expires and can be
//     clicked any number of times, so a non-technical admin can bookmark it or keep it in an email.
// Either sets a signed, httpOnly session cookie. The proxy (src/proxy.ts) re-issues it while the admin
// keeps using the panel, so they stay signed in until they press "Sign out".
// Nothing is stored server-side; ADMIN_SECRET signs the cookie and the links. Remove an email from
// ADMIN_EMAILS and its sessions and links stop working at once; change ADMIN_SECRET to cancel them all.
export const COOKIE = "tap_admin";
// 400 days is the longest cookie lifetime browsers accept; the proxy keeps renewing it.
export const SESSION_SECONDS = 60 * 60 * 24 * 400;
const RENEW_AFTER_SECONDS = 60 * 60 * 24;
const LINK_SECONDS = 60 * 60 * 24 * 365 * 100;

type Kind = "session" | "password" | "link";

export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "").split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
export const isAdminEmail = (email: string) => adminEmails().includes(email.trim().toLowerCase());

const secret = () => {
  const s = process.env.ADMIN_SECRET;
  return s && s.length >= 16 ? s : null;
};
/** Both must be configured; otherwise the admin stays locked. */
export const adminConfigured = () => !!secret() && adminEmails().length > 0;

const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");
const mac = (kind: Kind, body: string) => createHmac("sha256", secret()!).update(`${kind}.${body}`).digest();

/** Constant-time check of a typed password against ADMIN_SECRET. */
export function passwordMatches(given: string): boolean {
  if (!secret()) return false;
  return timingSafeEqual(mac("password", given), mac("password", secret()!));
}

export function signToken(kind: Kind, email: string, seconds: number): string {
  const body = b64(JSON.stringify({ e: email.toLowerCase(), x: Math.floor(Date.now() / 1000) + seconds }));
  return `${body}.${b64(mac(kind, body))}`;
}

/** Returns the email if the token is genuine, unexpired, and the email is still allowed. */
export function verifyToken(kind: Kind, token: string | undefined | null): string | null {
  if (!token || !secret()) return null;
  const [body, sig, extra] = token.split(".");
  if (!body || !sig || extra !== undefined) return null;
  const given = Buffer.from(sig, "base64url");
  const want = mac(kind, body);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;
  try {
    const { e, x } = JSON.parse(Buffer.from(body, "base64url").toString());
    if (typeof e !== "string" || typeof x !== "number" || x < Date.now() / 1000) return null;
    return isAdminEmail(e) ? e : null;
  } catch {
    return null;
  }
}

export const sessionCookie = (email: string) => ({
  name: COOKIE,
  value: signToken("session", email, SESSION_SECONDS),
  options: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: SESSION_SECONDS },
});

/** True when a valid session cookie is over a day old and should be re-issued to push its expiry out. */
export function sessionNeedsRenewal(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const { x } = JSON.parse(Buffer.from(token.split(".")[0], "base64url").toString());
    return typeof x === "number" && x - Date.now() / 1000 < SESSION_SECONDS - RENEW_AFTER_SECONDS;
  } catch {
    return false;
  }
}

/** A reusable sign-in link token for an admin email (see /admin/go/[token]). */
export const signInLinkToken = (email: string) => signToken("link", email, LINK_SECONDS);

/** The signed-in admin's email, or null. Call this in every admin page, action and route. */
export async function getAdmin(): Promise<string | null> {
  return verifyToken("session", (await cookies()).get(COOKIE)?.value);
}

export async function requireAdmin(): Promise<string> {
  const email = await getAdmin();
  if (!email) redirect("/admin/login");
  return email;
}
