import { useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import type { AccountRole, AccountUser } from '../lib/account';
import { CreativeLayout, CreativeViewProps, secondaryButtonClass } from './creativeShared';

interface AdminOverview {
  stats: { users: number; projects: number; activeSessions: number };
  users: Array<{ id: string; name: string; email: string; role: AccountRole; createdAt: number }>;
  projects: Array<{ id: string; name: string; userId: string; updatedAt: number }>;
}

interface AdminViewProps extends CreativeViewProps {
  user: AccountUser | null;
}

export function AdminView({ user, ...props }: AdminViewProps) {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/overview');
      const data = (await response.json().catch(() => ({}))) as Partial<AdminOverview> & { error?: string };
      if (!response.ok || !data.stats || !data.users || !data.projects) throw new Error(data.error || 'Could not load administrator data.');
      setOverview(data as AdminOverview);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load administrator data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <CreativeLayout
      {...props}
      title={props.copy.nav.admin}
      actions={<button type="button" onClick={load} disabled={loading} className={secondaryButtonClass}><RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>}
    >
      <main className="min-w-0 flex-1 overflow-y-auto bg-subtle p-4 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-5">
          {user?.role !== 'admin' && <div className="rounded-xl border border-status-err/30 bg-status-err-soft p-5 text-[13px] text-status-err">Administrator access is required.</div>}
          {error && <div className="rounded-xl border border-status-err/30 bg-status-err-soft p-5 text-[13px] text-status-err">{error}</div>}
          {overview && user?.role === 'admin' && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                {([['Users', overview.stats.users], ['Projects', overview.stats.projects], ['Active sessions', overview.stats.activeSessions]] as const).map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-line bg-surface p-5"><p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">{label}</p><p className="mt-2 text-3xl font-semibold text-ink">{value}</p></div>
                ))}
              </div>
              <section className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="flex items-center gap-2 border-b border-line p-4"><ShieldCheck className="h-4 w-4 text-accent" /><h2 className="text-[13px] font-medium text-ink">Users</h2></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-[12px]">
                    <thead className="bg-subtle text-ink-muted"><tr><th className="px-4 py-2 text-start font-medium">Name</th><th className="px-4 py-2 text-start font-medium">Email</th><th className="px-4 py-2 text-start font-medium">Role</th><th className="px-4 py-2 text-start font-medium">Created</th></tr></thead>
                    <tbody className="divide-y divide-line">{overview.users.map((account) => <tr key={account.id}><td className="px-4 py-3 text-ink">{account.name}</td><td dir="ltr" className="px-4 py-3 text-ink-secondary">{account.email}</td><td className="px-4 py-3 text-ink-secondary">{account.role}</td><td className="px-4 py-3 text-ink-muted">{new Date(account.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
                  </table>
                </div>
              </section>
              <section className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="border-b border-line p-4"><h2 className="text-[13px] font-medium text-ink">Projects</h2></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-[12px]">
                    <thead className="bg-subtle text-ink-muted"><tr><th className="px-4 py-2 text-start font-medium">Project</th><th className="px-4 py-2 text-start font-medium">Owner ID</th><th className="px-4 py-2 text-start font-medium">Updated</th></tr></thead>
                    <tbody className="divide-y divide-line">{overview.projects.map((project) => <tr key={project.id}><td className="px-4 py-3 text-ink">{project.name}</td><td className="px-4 py-3 font-mono text-[10px] text-ink-muted">{project.userId}</td><td className="px-4 py-3 text-ink-muted">{new Date(project.updatedAt).toLocaleString()}</td></tr>)}</tbody>
                  </table>
                </div>
              </section>
            </>
          )}
          {!overview && !error && !loading && <div className="rounded-xl border border-dashed border-line p-10 text-center text-[13px] text-ink-muted">Loading administrator overview…</div>}
        </div>
      </main>
    </CreativeLayout>
  );
}
