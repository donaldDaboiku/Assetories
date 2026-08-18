import Link from "next/link";
import { saveLeadAction } from "@/actions/admin";

export default function HomePage() {
  return (
    <div>
      <header className="sticky top-0 z-20 border-b border-line/60 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-[min(1120px,calc(100%-2rem))] items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal text-white">A</span>
            <span>Assetory<small className="block text-[0.68rem] uppercase tracking-wider text-muted">by GITSYSTEMNG</small></span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm font-semibold text-muted md:flex">
            <a href="#modules">Modules</a>
            <a href="#pricing">Pricing</a>
            <Link href="/login">Sign in</Link>
            <Link href="/login" className="btn btn-primary">Launch console</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-[min(1120px,calc(100%-2rem))] gap-10 py-16 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-teal">GITSYSTEMNG product</p>
            <h1 className="max-w-[12ch] text-5xl font-extrabold tracking-tight md:text-6xl">One register. Monthly for every client.</h1>
            <p className="mt-4 max-w-xl text-lg text-muted">Assetory is the operations console GITSYSTEMNG sells on a monthly subscription — IT, fleet, store, or facilities — with a super admin desk for billing.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login" className="btn btn-primary">Sign in to console</Link>
              <a href="#pricing" className="btn btn-ghost">Monthly plans</a>
            </div>
          </div>
          <aside className="rounded-3xl bg-navy p-5 text-slate-200 shadow-2xl">
            <div className="mb-4 grid grid-cols-3 gap-2">
              {[["Assets","1,284"],["Assigned","931"],["MRR","₦1.2m"]].map(([l,v]) => (
                <div key={l} className="rounded-xl border border-white/10 bg-white/5 p-3"><span className="text-xs text-slate-400">{l}</span><b className="block text-xl text-white">{v}</b></div>
              ))}
            </div>
            <p className="text-sm text-slate-400">Super admin renews each client one month at a time. Org users only work while the period is active.</p>
          </aside>
        </section>

        <section id="modules" className="mx-auto w-[min(1120px,calc(100%-2rem))] py-12">
          <h2 className="text-3xl font-bold">Modules</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-4">
            {[
              ["IT Assets", "Laptops, serials, RAM, OS"],
              ["Fleet Assets", "Vehicles, plate/VIN, off-road"],
              ["Operations Store", "SKU, issue, return, bins"],
              ["Facilities", "Plant, custodians, service"],
            ].map(([t, d]) => (
              <article key={t} className="card"><h3 className="font-bold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></article>
            ))}
          </div>
        </section>

        <section id="pricing" className="mx-auto w-[min(1120px,calc(100%-2rem))] py-12">
          <h2 className="text-3xl font-bold">Monthly subscriptions</h2>
          <p className="mt-2 text-muted">GITSYSTEMNG super admin activates and renews each organisation every month.</p>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <article className="card"><h3 className="font-bold">Starter</h3><p className="mt-2 text-3xl font-bold">₦45,000<span className="text-base font-semibold text-muted"> / month</span></p><p className="mt-2 text-sm text-muted">One module, 500 assets.</p></article>
            <article className="card border-teal shadow-lg"><h3 className="font-bold">Operations</h3><p className="mt-2 text-3xl font-bold">₦95,000<span className="text-base font-semibold text-muted"> / month</span></p><p className="mt-2 text-sm text-muted">All modules, unlimited assets.</p></article>
            <article className="card"><h3 className="font-bold">Enterprise</h3><p className="mt-2 text-3xl font-bold">Custom</p><p className="mt-2 text-sm text-muted">SLA, branches, private hosting.</p></article>
          </div>
        </section>

        <section className="mx-auto w-[min(1120px,calc(100%-2rem))] py-12">
          <div className="grid gap-8 rounded-3xl bg-navy p-8 text-white md:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal2">Sales</p>
              <h2 className="mt-2 text-3xl font-bold">Request a workspace</h2>
              <p className="mt-3 text-slate-300">Leads land in the super admin desk.</p>
            </div>
            <form action={saveLeadAction} className="grid gap-3 md:grid-cols-2">
              <label className="field text-slate-300">Name<input name="name" required className="bg-[#102033] text-white" /></label>
              <label className="field text-slate-300">Email<input name="email" type="email" required className="bg-[#102033] text-white" /></label>
              <label className="field text-slate-300">Organisation<input name="org" required className="bg-[#102033] text-white" /></label>
              <label className="field text-slate-300">Module
                <select name="module" className="bg-[#102033] text-white">
                  <option>IT Assets</option>
                  <option>Fleet Assets</option>
                  <option>Operations Store</option>
                  <option>Facilities</option>
                  <option>All modules</option>
                </select>
              </label>
              <label className="field text-slate-300 md:col-span-2">Notes<textarea name="notes" rows={3} className="bg-[#102033] text-white" /></label>
              <button className="btn btn-primary justify-self-start" type="submit">Send request</button>
            </form>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex w-[min(1120px,calc(100%-2rem))] justify-between py-8 text-sm text-muted">
        <span>Assetory · a GITSYSTEMNG product</span>
        <span>Monthly billing · super admin controlled</span>
      </footer>
    </div>
  );
}
