import { prisma } from "@/lib/prisma";
import { REGISTERS } from "@/lib/registers";
import { requireOrg } from "@/lib/session";
import { saveOrgSettingsAction } from "@/actions/assets";

export default async function SettingsPage() {
  const session = await requireOrg();
  const org = await prisma.organization.findUnique({ where: { id: session.orgId } });
  if (!org) return null;
  return (
    <div>
      <h1 className="text-2xl font-bold">Register settings</h1>
      <form action={saveOrgSettingsAction} className="card mt-4 grid max-w-xl gap-3">
        <label className="field">Register type
          <select name="registerType" defaultValue={org.registerType}>
            {Object.values(REGISTERS).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        <label className="field">Custom name (if custom)<input name="customName" defaultValue={org.customName} /></label>
        <label className="field">Tag prefix<input name="prefix" defaultValue={org.prefix} /></label>
        <label className="field">Starting number<input name="tagStart" type="number" defaultValue={org.tagStart} /></label>
        <label className="field">Padding<input name="tagPadding" type="number" defaultValue={org.tagPadding} /></label>
        <button className="btn btn-primary" type="submit">Save</button>
      </form>
    </div>
  );
}
