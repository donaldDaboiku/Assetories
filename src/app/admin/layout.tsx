import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { requireSuperAdmin } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSuperAdmin();
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 flex-col bg-navy p-4 text-slate-300">
        <p className="px-2 text-lg font-bold text-white">Assetory</p>
        <p className="px-2 text-xs text-slate-400">Super admin</p>
        <nav className="mt-6 grid gap-1 text-sm font-semibold">
          <Link className="rounded-lg px-3 py-2 hover:bg-white/10" href="/admin">Overview</Link>
          <Link className="rounded-lg px-3 py-2 hover:bg-white/10" href="/admin/clients">Clients & billing</Link>
          <Link className="rounded-lg px-3 py-2 hover:bg-white/10" href="/admin/leads">Leads</Link>
        </nav>
        <div className="mt-auto px-2 text-xs">
          <p>{session.name}</p>
          <form action={logoutAction}><button className="mt-2 text-teal2" type="submit">Sign out</button></form>
        </div>
      </aside>
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
