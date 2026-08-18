import { prisma } from "@/lib/prisma";

export default async function LeadsPage() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <h1 className="text-2xl font-bold">Inbound leads</h1>
      <div className="card mt-4 overflow-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-paper text-left text-muted">
            <tr><th className="p-3">When</th><th>Name</th><th>Org</th><th>Module</th><th>Email</th></tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id} className="border-t border-line">
                <td className="p-3">{l.createdAt.toLocaleString()}</td>
                <td>{l.name}</td>
                <td>{l.org}</td>
                <td>{l.module}</td>
                <td>{l.email}</td>
              </tr>
            ))}
            {leads.length === 0 ? <tr><td className="p-3 text-muted" colSpan={5}>No leads yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
