import { prisma } from "@/lib/prisma";
import { catalog } from "@/lib/registers";
import { requireOrg } from "@/lib/session";

export default async function OverviewPage() {
  const session = await requireOrg();
  const [org, assets, recent] = await Promise.all([
    prisma.organization.findUnique({ where: { id: session.orgId } }),
    prisma.asset.findMany({ where: { organizationId: session.orgId } }),
    prisma.activity.findMany({ where: { organizationId: session.orgId }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);
  const cat = catalog(org?.registerType || "it", org?.customName);
  const counts = {
    total: assets.length,
    Assigned: assets.filter((a) => a.status === "Assigned").length,
    Available: assets.filter((a) => a.status === "Available").length,
    Faulty: assets.filter((a) => a.status === "Faulty").length,
  };
  const attention = assets.filter((a) => a.status === "Faulty");

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-muted">{cat.subtitle}</p>
      <h1 className="text-2xl font-bold">Operations overview</h1>
      <div className="mt-5 grid gap-3 md:grid-cols-4">
        <article className="card"><p className="text-sm text-muted">Total {cat.items}</p><p className="text-3xl font-bold">{counts.total}</p></article>
        <article className="card"><p className="text-sm text-muted">{cat.status.Assigned}</p><p className="text-3xl font-bold">{counts.Assigned}</p></article>
        <article className="card"><p className="text-sm text-muted">{cat.status.Available}</p><p className="text-3xl font-bold">{counts.Available}</p></article>
        <article className="card"><p className="text-sm text-muted">{cat.status.Faulty}</p><p className="text-3xl font-bold">{counts.Faulty}</p></article>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <article className="card">
          <h2 className="font-bold">Needs attention</h2>
          <div className="mt-3 grid gap-2">
            {attention.map((a) => (
              <div key={a.id} className="rounded-lg border border-line p-3 text-sm">
                <b>{a.name}</b>
                <p className="font-mono text-xs text-muted">{a.assetTag} · {a.serial}</p>
              </div>
            ))}
            {attention.length === 0 ? <p className="text-sm text-muted">Nothing {cat.status.Faulty.toLowerCase()}.</p> : null}
          </div>
        </article>
        <article className="card">
          <h2 className="font-bold">Recent activity</h2>
          <div className="mt-3 grid gap-2">
            {recent.map((h) => (
              <div key={h.id} className="rounded-lg border border-line p-3 text-sm">
                <b>{h.action} · {h.name}</b>
                <p className="text-xs text-muted">{h.assetTag} · {h.createdAt.toLocaleString()}</p>
              </div>
            ))}
            {recent.length === 0 ? <p className="text-sm text-muted">No movements yet.</p> : null}
          </div>
        </article>
      </div>
    </div>
  );
}
