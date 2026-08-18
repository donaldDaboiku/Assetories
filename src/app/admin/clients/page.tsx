import { prisma } from "@/lib/prisma";
import { REGISTERS } from "@/lib/registers";
import { isSubscriptionActive } from "@/lib/subscription";
import { changePlanAction, createClientAction, renewSubscriptionAction, setSubscriptionStatusAction } from "@/actions/admin";

function naira(n: number) {
  return n === 0 ? "Custom" : `₦${n.toLocaleString("en-NG")}/mo`;
}

export default async function ClientsPage() {
  const [orgs, plans] = await Promise.all([
    prisma.organization.findMany({
      include: {
        subscription: { include: { plan: true } },
        users: { where: { role: "ORG_ADMIN" } },
        _count: { select: { assets: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.plan.findMany({ orderBy: { monthlyPriceNgn: "asc" } }),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <div>
        <h1 className="text-2xl font-bold">Clients & monthly billing</h1>
        <div className="mt-4 grid gap-3">
          {orgs.map((o) => (
            <article key={o.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{o.name}</h2>
                  <p className="text-sm text-muted">{o.industry || "—"} · {o.registerType} · {o._count.assets} assets · {o.users[0]?.email}</p>
                </div>
                <span className={`status status-${o.subscription?.status || "CANCELED"}`}>
                  {isSubscriptionActive(o.subscription) ? "Active this month" : o.subscription?.status || "None"}
                </span>
              </div>
              {o.subscription ? (
                <div className="mt-3 flex flex-wrap items-end gap-2 text-sm">
                  <p className="text-muted">{o.subscription.plan.name} · {naira(o.subscription.plan.monthlyPriceNgn)} · ends {o.subscription.currentPeriodEnd.toLocaleDateString()}</p>
                  <form action={renewSubscriptionAction}>
                    <input type="hidden" name="subscriptionId" value={o.subscription.id} />
                    <button className="btn btn-primary" type="submit">Renew +1 month</button>
                  </form>
                  <form action={changePlanAction} className="flex gap-2">
                    <input type="hidden" name="subscriptionId" value={o.subscription.id} />
                    <select name="planId" defaultValue={o.subscription.planId} className="rounded-lg border border-line px-2">
                      {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <button className="btn btn-ghost" type="submit">Change plan</button>
                  </form>
                  <form action={setSubscriptionStatusAction} className="flex gap-2">
                    <input type="hidden" name="subscriptionId" value={o.subscription.id} />
                    <select name="status" defaultValue={o.subscription.status} className="rounded-lg border border-line px-2">
                      <option>ACTIVE</option>
                      <option>TRIALING</option>
                      <option>PAST_DUE</option>
                      <option>CANCELED</option>
                    </select>
                    <button className="btn btn-ghost" type="submit">Set status</button>
                  </form>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
      <aside className="card h-fit">
        <h2 className="font-bold">Onboard a client</h2>
        <p className="mt-1 text-sm text-muted">Creates the organisation, an admin login, and the first paid month.</p>
        <form action={createClientAction} className="mt-4 grid gap-3">
          <label className="field">Organisation<input name="name" required /></label>
          <label className="field">Industry<input name="industry" /></label>
          <label className="field">Register
            <select name="registerType">
              {Object.values(REGISTERS).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <label className="field">Monthly plan
            <select name="planId">
              {plans.map((p) => <option key={p.id} value={p.id}>{p.name} · {naira(p.monthlyPriceNgn)}</option>)}
            </select>
          </label>
          <label className="field">Admin name<input name="adminName" required /></label>
          <label className="field">Admin email<input name="adminEmail" type="email" required /></label>
          <label className="field">Temporary password<input name="adminPassword" type="password" required minLength={8} /></label>
          <button className="btn btn-primary" type="submit">Create + start month</button>
        </form>
      </aside>
    </div>
  );
}
