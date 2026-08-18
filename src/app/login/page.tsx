import { loginAction } from "@/actions/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const q = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen w-[min(440px,calc(100%-2rem))] flex-col justify-center">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal">GITSYSTEMNG</p>
      <h1 className="mt-2 text-3xl font-bold">Sign in to Assetory</h1>
      <p className="mt-2 text-sm text-muted">Super admin manages monthly subscriptions. Client users enter their organisation console.</p>
      {q.error ? <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Email or password is wrong.</p> : null}
      <form action={loginAction} className="card mt-6 grid gap-3">
        <input type="hidden" name="next" value={q.next || ""} />
        <label className="field">Email<input name="email" type="email" required placeholder="admin@gitsystemng.com" /></label>
        <label className="field">Password<input name="password" type="password" required /></label>
        <button className="btn btn-primary" type="submit">Sign in</button>
      </form>
      <div className="mt-4 rounded-xl border border-line bg-white p-4 text-sm text-muted">
        <p className="font-semibold text-ink">Demo accounts</p>
        <p className="mt-1">Super admin: <code>admin@gitsystemng.com</code> / <code>Assetory#Admin1</code></p>
        <p>Client: <code>ops@demo.client</code> / <code>Demo#Client1</code></p>
      </div>
    </main>
  );
}
