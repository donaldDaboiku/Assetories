import { prisma } from "@/lib/prisma";
import { requireOrg } from "@/lib/session";

export default async function ActivityPage() {
  const session = await requireOrg();
  const rows = await prisma.activity.findMany({
    where: { organizationId: session.orgId },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <h1 className="text-2xl font-bold">Activity log</h1>
      <div className="card mt-4 grid gap-2">
        {rows.map((h) => (
          <div key={h.id} className="flex justify-between rounded-lg border border-line p-3 text-sm">
            <div>
              <b>{h.action} · {h.name || h.serial}</b>
              <p className="text-xs text-muted">{h.assetTag} {h.fromUser ? `from ${h.fromUser}` : ""} {h.toUser ? `to ${h.toUser}` : ""}</p>
            </div>
            <span className="text-muted">{h.createdAt.toLocaleString()}</span>
          </div>
        ))}
        {rows.length === 0 ? <p className="text-muted">No movements yet.</p> : null}
      </div>
    </div>
  );
}
