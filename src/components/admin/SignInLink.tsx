"use client";
import { useState } from "react";
import { makeSignInLink } from "@/app/admin/actions";

export function SignInLink({ emails }: { emails: string[] }) {
  const [email, setEmail] = useState(emails[0] ?? "");
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const make = async () => {
    setMsg(null);
    const r = await makeSignInLink(email);
    if (r.ok) setUrl(r.url);
    else setMsg({ ok: false, text: r.error });
  };
  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setMsg({ ok: true, text: "Copied." });
  };

  return (
    <section className="a-card">
      <h2>Sign-in link</h2>
      <p className="a-muted">
        A personal link that signs the person in with one click, with no password. It works every time and never expires.
        They stay signed in until they press Sign out. Treat it like a key: anyone with the link can open this admin.
      </p>
      <div className="a-row">
        <select value={email} onChange={(e) => { setEmail(e.target.value); setUrl(""); }} aria-label="Admin email">
          {emails.map((e) => <option key={e}>{e}</option>)}
        </select>
        <button type="button" className="a-btn a-btn-sm" onClick={make}>Make link</button>
      </div>
      {url && (
        <div className="a-row">
          <input readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Sign-in link" style={{ flex: 1, minWidth: 0 }} />
          <button type="button" className="a-btn a-btn-sm" onClick={copy}>Copy</button>
        </div>
      )}
      {msg && <p className={msg.ok ? "a-ok" : "a-err"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
    </section>
  );
}
