import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminConfigured, getAdmin } from "@/lib/admin-auth";

export default async function Login({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  const badLink = (await searchParams).link === "invalid";
  return (
    <main className="a-center">
      <h1>Take a pic admin</h1>
      <p className="a-muted">Sign in with your admin email and password. You'll stay signed in on this browser until you sign out.</p>
      {badLink && <p className="a-err" role="alert">That sign-in link no longer works. Ask for a new one, or sign in below.</p>}
      {!adminConfigured() && (
        <p className="a-err" role="alert">Admin access isn't configured. In Vercel, set <code>ADMIN_EMAILS</code> (comma-separated) and <code>ADMIN_SECRET</code> (the admin password, 16+ characters), then redeploy.</p>
      )}
      <LoginForm />
    </main>
  );
}
