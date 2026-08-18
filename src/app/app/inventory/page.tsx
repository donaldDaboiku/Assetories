import { prisma } from "@/lib/prisma";
import { catalog } from "@/lib/registers";
import { requireOrg } from "@/lib/session";
import { assignAssetAction, createAssetAction, markFaultyAction, reassignAssetAction, resolveFaultAction, returnAssetAction } from "@/actions/assets";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const session = await requireOrg();
  const q = await searchParams;
  const org = await prisma.organization.findUnique({ where: { id: session.orgId } });
  const cat = catalog(org?.registerType || "it", org?.customName);
  const assets = await prisma.asset.findMany({
    where: { organizationId: session.orgId },
    orderBy: { assetTag: "asc" },
  });
  const filtered = assets.filter((a) => {
    if (q.status && q.status !== "all" && a.status !== q.status) return false;
    const term = (q.q || "").toLowerCase();
    if (!term) return true;
    return [a.name, a.serial, a.assetTag, a.assignedTo, a.department].some((v) => v.toLowerCase().includes(term));
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">{cat.Item} inventory</h1>
      <form className="mt-4 flex flex-wrap gap-2">
        <input className="rounded-xl border border-line px-3 py-2" name="q" defaultValue={q.q} placeholder={`Search ${cat.idShort.toLowerCase()}`} />
        <select name="status" defaultValue={q.status || "all"} className="rounded-xl border border-line px-3 py-2">
          <option value="all">All</option>
          <option value="Available">{cat.status.Available}</option>
          <option value="Assigned">{cat.status.Assigned}</option>
          <option value="Faulty">{cat.status.Faulty}</option>
        </select>
        <button className="btn btn-ghost" type="submit">Filter</button>
      </form>

      <details className="card mt-4">
        <summary className="cursor-pointer font-bold">Add {cat.item}</summary>
        <form action={createAssetAction} className="mt-3 grid gap-3 md:grid-cols-2">
          <label className="field">{cat.Item} name<input name="name" required /></label>
          <label className="field">{cat.idLabel}<input name="serial" required /></label>
          <label className="field">Type
            <select name="type">{cat.types.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label className="field">Unit / subsidiary<input name="subsidiary" /></label>
          {cat.specs.map((s) => <label key={s.key} className="field">{s.label}<input name={s.key} /></label>)}
          <button className="btn btn-primary md:col-span-2" type="submit">Add to register</button>
        </form>
      </details>

      <div className="card mt-4 overflow-auto p-0">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="bg-paper text-left text-muted">
            <tr>
              <th className="p-3">Tag</th>
              <th>{cat.Item}</th>
              <th>{cat.idShort}</th>
              <th>Status</th>
              <th>{cat.person}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} className="border-t border-line">
                <td className="p-3 font-mono text-xs text-teal">{a.assetTag}</td>
                <td>{a.name}</td>
                <td className="font-mono text-xs">{a.serial}</td>
                <td><span className={`status status-${a.status}`}>{cat.status[a.status as keyof typeof cat.status] || a.status}</span></td>
                <td>{a.assignedTo || "—"}</td>
                <td className="p-2">
                  {a.status === "Available" ? (
                    <form action={assignAssetAction} className="flex gap-1">
                      <input type="hidden" name="id" value={a.id} />
                      <input name="user" required placeholder={cat.person} className="w-28 rounded border border-line px-2 py-1" />
                      <input name="department" placeholder="Dept" className="w-20 rounded border border-line px-2 py-1" />
                      <button className="btn btn-primary py-1" type="submit">{cat.assignVerb}</button>
                    </form>
                  ) : null}
                  {a.status === "Assigned" ? (
                    <div className="flex gap-1">
                      <form action={reassignAssetAction} className="flex gap-1">
                        <input type="hidden" name="id" value={a.id} />
                        <input name="user" required placeholder={cat.personNew} className="w-28 rounded border border-line px-2 py-1" />
                        <button className="btn btn-ghost py-1" type="submit">Reassign</button>
                      </form>
                      <form action={returnAssetAction}><input type="hidden" name="id" value={a.id} /><button className="btn btn-ghost py-1" type="submit">Return</button></form>
                      <form action={markFaultyAction}><input type="hidden" name="id" value={a.id} /><button className="btn btn-ghost py-1" type="submit">{cat.faultVerb}</button></form>
                    </div>
                  ) : null}
                  {a.status === "Faulty" ? (
                    <form action={resolveFaultAction}><input type="hidden" name="id" value={a.id} /><button className="btn btn-primary py-1" type="submit">{cat.resolveVerb}</button></form>
                  ) : null}
                  {a.status === "Available" ? (
                    <form action={markFaultyAction} className="mt-1"><input type="hidden" name="id" value={a.id} /><button className="btn btn-ghost py-1" type="submit">{cat.faultVerb}</button></form>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
