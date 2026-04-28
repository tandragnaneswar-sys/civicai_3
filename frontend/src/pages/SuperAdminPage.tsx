import { PageWrapper } from '../components/layout/PageWrapper';
import { Card } from '../components/ui/Card';

export default function SuperAdminPage() {
  return (
    <PageWrapper className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-[var(--color-civic-ink)]">Super Admin Dashboard</h1>
        <p className="text-[var(--color-text-secondary)]">Platform wide controls and monitoring</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="font-bold mb-2 text-lg">Organizations</h3>
          <div className="text-3xl font-mono text-[var(--color-data-blue)]">12 Active</div>
          <button className="mt-4 text-sm text-blue-600 hover:underline">Manage &rarr;</button>
        </Card>
        
        <Card className="p-6">
          <h3 className="font-bold mb-2 text-lg">AI Pipeline Health</h3>
          <div className="text-3xl font-mono text-[var(--color-active-green)]">99.8%</div>
          <div className="text-sm text-[var(--color-text-secondary)] mt-1">Vision + Gemini APIs OK</div>
        </Card>
        
        <Card className="p-6">
          <h3 className="font-bold mb-2 text-lg">API Quota Usage</h3>
          <div className="text-3xl font-mono text-[var(--color-pending-amber)]">45%</div>
          <div className="text-sm text-[var(--color-text-secondary)] mt-1">Reset in 14 days</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--color-border)] bg-gray-50">
            <h3 className="font-bold">Pending Approvals</h3>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            <div className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium">Red Cross Mumbai</p>
                <p className="text-sm text-gray-500">Requested 2 hrs ago</p>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm font-medium">Approve</button>
                <button className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-medium">Reject</button>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--color-border)] bg-gray-50">
            <h3 className="font-bold">Recent Audit Logs</h3>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            <div className="p-4">
              <p className="text-sm"><span className="font-mono text-gray-500">10:42 AM</span> - NGO Admin <span className="font-medium">demo_org</span> exported 500 records.</p>
            </div>
            <div className="p-4">
              <p className="text-sm"><span className="font-mono text-gray-500">09:15 AM</span> - System auto-archived 12 stale issues.</p>
            </div>
            <div className="p-4">
              <p className="text-sm"><span className="font-mono text-gray-500">08:00 AM</span> - Volunteer user_789 accepted task ISSUE-XYZ.</p>
            </div>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
}
