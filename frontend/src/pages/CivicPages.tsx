import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

const issueRows = [
  ["Water", "128", "82%", "1h 42m"],
  ["Health", "74", "71%", "1h 58m"],
  ["Food", "96", "88%", "1h 19m"],
  ["Education", "41", "64%", "2h 04m"],
];

const volunteers = [
  ["Asha Kumar", "First aid, logistics", "Mumbai East", "Available", "34"],
  ["Rafiq Shaikh", "Water, transport", "Dharavi", "On task", "28"],
  ["Meera Iyer", "Food distribution", "Thane", "Available", "51"],
  ["Daniel Fernandes", "Documentation", "Navi Mumbai", "Offline", "19"],
];

const impactPhoto =
  "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1100&q=82";
const fieldPhoto =
  "https://images.unsplash.com/photo-1573497491208-6b1acb260507?auto=format&fit=crop&w=900&q=82";

export function ImpactDashboardPage() {
  const downloadDonorReport = () => {
    const csv = [
      'Category,Reported,Resolved,Assignment Time',
      ...issueRows.map((row) => row.join(',')),
    ].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'civicai-impact-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-data-blue)]">Public Impact</p>
          <h2 className="text-4xl font-bold">Anonymized community response dashboard</h2>
        </div>
        <Button variant="secondary" onClick={downloadDonorReport}>Download donor report</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Issues reported", "3,482"],
          ["Resolved", "78%"],
          ["Volunteer hours", "9,640"],
          ["Avg. assignment", "1h 48m"],
        ].map(([label, value]) => (
          <Card key={label} className="p-5">
            <p className="text-sm text-[var(--color-text-secondary)]">{label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-[var(--color-civic-ink)]">{value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="relative min-h-[420px] overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#1A222D] p-6 text-white">
          <img
            src={impactPhoto}
            alt="Volunteers and community partners coordinating local support"
            className="absolute inset-0 h-full w-full object-cover opacity-45 grayscale-[20%]"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(230,57,70,.34),transparent_22%),radial-gradient(circle_at_65%_55%,rgba(69,123,157,.34),transparent_24%),linear-gradient(180deg,rgba(13,17,23,.64),rgba(13,17,23,.88))]" />
          <div className="relative">
          <p className="font-mono text-xs uppercase tracking-wider text-white/70">Regional heatmap</p>
          <div className="mt-56 max-w-md">
            <h3 className="text-2xl font-bold text-white">Mumbai pilot zone</h3>
            <p className="mt-2 text-sm text-white/75">Heat intensity reflects active unresolved reports. Public view omits personal data and exact household coordinates.</p>
          </div>
          </div>
        </div>
        <Card className="p-5">
          <h3 className="text-lg font-bold">Category outcomes</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <tr><th className="py-3">Category</th><th>Reported</th><th>Resolved</th><th>Assign time</th></tr>
              </thead>
              <tbody>
                {issueRows.map((row) => (
                  <tr key={row[0]} className="border-b border-[var(--color-border)] last:border-0">
                    {row.map((cell) => <td key={cell} className="py-3">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </section>
  );
}

export function VolunteersPage() {
  const [roster, setRoster] = useState(volunteers);
  const [notice, setNotice] = useState<string | null>(null);

  const inviteVolunteer = () => {
    const newVolunteer = [`Volunteer ${roster.length + 1}`, "Relief coordination", "Preview zone", "Invited", "0"];
    setRoster((current) => [newVolunteer, ...current]);
    setNotice(`Invite link generated for ${newVolunteer[0]} and added to the roster.`);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-4xl font-bold">Volunteer roster</h2>
          <p className="text-[var(--color-text-secondary)]">Skill, availability, zone, and task load for assignment decisions.</p>
        </div>
        <Button onClick={inviteVolunteer}>Invite volunteer</Button>
      </div>
      {notice && <p className="rounded-md border border-[var(--color-active-green)] bg-[var(--color-active-green)]/10 p-3 text-sm text-[var(--color-civic-ink)]">{notice}</p>}
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)]">
            <tr><th className="p-4">Name</th><th>Skills</th><th>Zone</th><th>Availability</th><th>Tasks</th></tr>
          </thead>
          <tbody>
            {roster.map((row) => (
              <tr key={row[0]} className="border-b border-[var(--color-border)] last:border-0">
                {row.map((cell, index) => <td key={cell} className={index === 0 ? "p-4 font-medium" : "p-4"}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  );
}

export function AnalyticsPage() {
  return (
    <section className="space-y-6">
      <h2 className="text-4xl font-bold">Impact analytics</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {["Reported to assigned", "Assigned to resolved", "Verified completion"].map((label, index) => (
          <Card key={label} className="p-5">
            <p className="text-sm text-[var(--color-text-secondary)]">{label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{[86, 74, 69][index]}%</p>
            <div className="mt-4 h-2 rounded bg-[var(--color-border)]">
              <div className="h-2 rounded bg-[var(--color-active-green)]" style={{ width: `${[86, 74, 69][index]}%` }} />
            </div>
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <h3 className="text-lg font-bold">Heatmap evolution</h3>
        <input aria-label="Heatmap timeline" type="range" min="1" max="30" defaultValue="18" className="mt-6 w-full accent-[var(--color-data-blue)]" />
      </Card>
    </section>
  );
}

export function SettingsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <h2 className="text-4xl font-bold">Workspace settings</h2>
      <Card className="p-6">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSave}>
          <label className="space-y-2 text-sm font-medium">Organization name<input className="h-11 w-full rounded-md border border-[var(--color-border)] px-3" defaultValue="CivicAI Demo NGO" /></label>
          <label className="space-y-2 text-sm font-medium">Primary zone<input className="h-11 w-full rounded-md border border-[var(--color-border)] px-3" defaultValue="Mumbai, MH" /></label>
          <label className="space-y-2 text-sm font-medium">Urgency threshold<input className="h-11 w-full rounded-md border border-[var(--color-border)] px-3" defaultValue="7" /></label>
          <label className="space-y-2 text-sm font-medium">Webhook URL<input className="h-11 w-full rounded-md border border-[var(--color-border)] px-3" placeholder="https://example.org/webhook" /></label>
          <div className="md:col-span-2 flex items-center gap-3">
            <Button type="submit">Save settings</Button>
            {saved && <span className="text-sm font-medium text-[var(--color-active-green)]">Settings saved locally.</span>}
          </div>
        </form>
      </Card>
    </section>
  );
}

export function FieldSubmitPage() {
  const [saved, setSaved] = useState(false);

  const handleSaveOffline = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <section className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.85fr_1fr]">
      <div className="relative min-h-[520px] overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#1A222D]">
        <img
          src={fieldPhoto}
          alt="Field worker documenting community needs on a mobile device"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,17,23,.18),rgba(13,17,23,.82))]" />
        <div className="absolute bottom-0 p-6 text-white">
          <p className="font-mono text-xs uppercase tracking-wider text-white/70">Offline first</p>
          <h2 className="mt-2 text-3xl font-bold text-white">Field evidence stays organized until the network returns.</h2>
        </div>
      </div>
      <div className="space-y-6">
        <div>
          <h2 className="text-4xl font-bold">Field submission queue</h2>
          <p className="text-[var(--color-text-secondary)]">Mobile-first capture for photo, voice, text, category, GPS, and offline sync state.</p>
        </div>
        <Card className="p-6">
        <form className="space-y-4" onSubmit={handleSaveOffline}>
          <input aria-label="Photo or audio upload" type="file" className="w-full rounded-md border border-dashed border-[var(--color-border)] p-4" />
          <select aria-label="Category" className="h-11 w-full rounded-md border border-[var(--color-border)] px-3"><option>Water crisis</option><option>Health emergency</option><option>Food shortage</option></select>
          <textarea aria-label="Field notes" rows={5} className="w-full rounded-md border border-[var(--color-border)] p-3" placeholder="Field notes or voice transcript" />
          <div className="flex flex-wrap gap-3"><Button type="submit">Save offline</Button><Link to="/upload" className="civic-btn-secondary">Sync queue</Link></div>
          {saved && <p className="rounded-md border border-[var(--color-active-green)] bg-[var(--color-active-green)]/10 p-3 text-sm text-[var(--color-civic-ink)]">Field submission saved to the offline queue.</p>}
        </form>
        </Card>
      </div>
    </section>
  );
}

export function PendingApprovalPage() {
  return (
    <section className="mx-auto max-w-xl text-center">
      <Card className="p-8">
        <h2 className="text-3xl font-bold">Approval pending</h2>
        <p className="mt-3 text-[var(--color-text-secondary)]">Your NGO workspace is waiting for CivicAI admin verification.</p>
      </Card>
    </section>
  );
}
