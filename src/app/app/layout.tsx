import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { prisma } from "@/lib/prisma";
import { catalog } from "@/lib/registers";
import { requireOrg } from "@/lib/session";
import { daysLeft, isSubscriptionActive } from "@/lib/subscription";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireOrg();
  const org = await prisma.organization.findUnique({
    where: { id: session.orgId },
    include: { subscription: { include: { plan: true } } },
  });
  if (!org) return <p className="p-8">Organisation not found.</p>;
  const active = isSubscriptionActive(org.subscription);
  const cat = catalog(org.registerType, org.customName);

  if (!active) {
    return (
      <main className="mx-auto max-w-lg p-8">
        <h1 className="text-2xl font-bold">Subscription paused</h1>
        <p className="mt-3 text-muted">
          {org.name} does not have an active monthly period.
          Ask GITSYSTEMNG super admin to renew from the billing desk.
        </p>
        <p className="mt-2 text-sm text-muted">Plan: {org.subscription?.plan.name || "none"} · status {org.subscription?.status || "none"}</p>
        <form action={logoutAction} className="mt-6"><button className="btn btn-dark" type="submit">Sign out</button></form>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 flex-col bg-navy p-4 text-slate-300">
        <p className="px-2 text-lg font-bold text-white">Assetory</p>
        <p className="px-2 text-xs text-slate-400">{org.name}</p>
        <p className="px-2 text-xs text-teal2">{cat.name}</p>
        <nav className="mt-6 grid gap-1 text-sm font-semibold">
          <Link className="rounded-lg px-3 py-2 hover:bg-white/10" href="/app">Overview</Link>
          <Link className="rounded-lg px-3 py-2 hover:bg-white/10" href="/app/inventory">Inventory</Link>
          <Link className="rounded-lg px-3 py-2 hover:bg-white/10" href="/app/activity">Activity</Link>
          <Link className="rounded-lg px-3 py-2 hover:bg-white/10" href="/app/settings">Settings</Link>
        </nav>
        <div className="mt-auto px-2 text-xs">
          <p>{org.subscription?.plan.name} · {daysLeft(org.subscription)} days left</p>
          <p className="mt-1">{session.name}</p>
          <form action={logoutAction}><button className="mt-2 text-teal2" type="submit">Sign out</button></form>
        </div>
      </aside>
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
