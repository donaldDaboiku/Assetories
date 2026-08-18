import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isSubscriptionActive } from "@/lib/subscription";

function naira(n: number) {
  return `₦${n.toLocaleString("en-NG")}`;
}

export default async function AdminHome() {
  const [orgs, leads] = await Promise.all([
    prisma.organization.findMany({
      include: { subscription: { include: { plan: true } }, _count: { select: { assets: true, users: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.lead.count(),
  ]);
  const active = orgs.filter((o) => isSubscriptionActive(o.subscription));
  const mrr = active.reduce((sum, o) => sum + (o.subscription?.plan.monthlyPriceNgn || 0), 0);
  const expiring = orgs.filter((o) => {
    if (!o.subscription) return false;
    const days = Math.ceil((o.subscription.currentPeriodEnd.getTime() - Date.now()) / 86400000);
    return days >= 0 && days <= 7;
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">GITSYSTEMNG billing</h1>
      <p className="mt-1 text-muted">Monthly subscriptions across client organisations.</p>
      <div className="mt-6 grid gap-3 md:grid-cols-4">
        <article className="card"><p className="text-sm text-muted">Clients</p><p className="text-3xl font-bold">{orgs.length}</p></article>
        <article className="card"><p className="text-sm text-muted">Active this month</p><p className="text-3xl font-bold">{active.length}</p></article>
        <article className="card"><p className="text-sm text-muted">MRR</p><p className="text-3xl font-bold">{naira(mrr)}</p></article>
        <article className="card"><p className="text-sm text-muted">Leads</p><p className="text-3xl font-bold">{leads}</p></article>
      </div>
      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-bold">Renewals due in 7 days</h2>
        <Link href="/admin/clients" className="btn btn-primary">Manage clients</Link>
      </div>
      <div className="mt-3 overflow-auto card p-0">
        <table className="w-full text-sm">
          <thead className="bg-paper text-left text-muted"><tr><th className="p-3">Client</th><th>Plan</th><th>Period end</th><th>Status</th></tr></thead>
          <tbody>
            {expiring.map((o) => (
              <tr key={o.id} className="border-t border-line">
                <td className="p-3 font-semibold">{o.name}</td>
                <td>{o.subscription?.plan.name}</td>
                <td>{o.subscription?.currentPeriodEnd.toLocaleDateString()}</td>
                <td><span className={`status status-${o.subscription?.status}`}>{o.subscription?.status}</span></td>
              </tr>
            ))}
            {expiring.length === 0 ? <tr><td className="p-3 text-muted" colSpan={4}>No renewals this week.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
