import { useState, type FormEvent } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useIssueStore } from '../store/issueStore';

export default function ReportPage() {
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    locationHint: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const addIssue = useIssueStore(state => state.addIssue);

  const createLocalReportIssue = () => ({
    id: `PUBLIC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    title: `${formData.category || 'Community'} need reported`,
    description_raw: formData.description,
    description_ai_summary: formData.description,
    category: formData.category || 'general',
    urgency_score: formData.category === 'health' ? 9 : formData.category === 'water' ? 8 : 6,
    urgency_label: formData.category === 'health' || formData.category === 'water' ? 'high' : 'medium',
    status: 'pending_review',
    created_at: Date.now(),
    location_hint: formData.locationHint,
    source_type: 'public_report',
  });

  const submitToBackend = async () => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 1500);

    try {
      const res = await fetch('http://127.0.0.1:5001/demo-project/us-central1/publicApi/process-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          org_id: "demo_org",
          uploaded_by: "public",
          raw_text: formData.description,
          categoryUrl: formData.category,
          locationHint: formData.locationHint
        })
      });

      if (!res.ok) throw new Error(`Backend returned ${res.status}`);
      const data = await res.json() as { issue?: ReturnType<typeof createLocalReportIssue> };
      return data.issue ?? createLocalReportIssue();
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setNotice(null);
    
    try {
      const issue = await submitToBackend();
      addIssue(issue);
      setSubmittedId(issue.id);
    } catch (err) {
      console.error("API write error:", err);
      const issue = createLocalReportIssue();
      addIssue(issue);
      setSubmittedId(issue.id);
      setNotice("Local preview mode: backend is offline, so this report was staged locally.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="max-w-xl mx-auto mt-20 p-4">
        <Card glassmorphism className="p-8 text-center border-l-4 border-l-[var(--color-active-green)]">
          <h2 className="text-3xl font-bold text-[var(--color-civic-ink)] mb-4">Report Received!</h2>
          <p className="text-[var(--color-text-secondary)] mb-6">
            Thank you for helping the community. Your submission ID is: <br/>
            <strong className="text-2xl mt-2 block font-mono text-[var(--color-data-blue)]">{submittedId}</strong>
          </p>
          {notice && (
            <p className="mb-6 rounded-md border border-[var(--color-pending-amber)] bg-[var(--color-pending-amber)]/15 p-3 text-sm text-[var(--color-civic-ink)]">
              {notice}
            </p>
          )}
          <Button onClick={() => setSubmittedId(null)}>Submit Another Report</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 p-4">
      <Card glassmorphism className="p-6 md:p-8">
        <h2 className="text-3xl font-bold mb-2 text-[var(--color-civic-ink)]">Submit a Community Need</h2>
        <p className="text-[var(--color-text-secondary)] mb-8">
          Fill out this form to alert nearby volunteers and NGOs.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="report-category" className="block text-sm font-medium mb-2 text-[var(--color-civic-ink)]">Category</label>
            <select 
              id="report-category"
              required
              className="w-full flex h-11 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-data-blue)]"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              <option value="" disabled>Select Issue Type</option>
              <option value="water">Water Crisis</option>
              <option value="health">Health Emergency</option>
              <option value="food">Food Shortage</option>
              <option value="infrastructure">Infrastructure</option>
            </select>
          </div>

          <div>
            <label htmlFor="report-location" className="block text-sm font-medium mb-2 text-[var(--color-civic-ink)]">Location Hint Area</label>
            <input 
              id="report-location"
              required
              type="text"
              placeholder="e.g. Near Central District Hospital"
              className="w-full flex h-11 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-data-blue)]"
              value={formData.locationHint}
              onChange={e => setFormData({...formData, locationHint: e.target.value})}
            />
          </div>

          <div>
            <label htmlFor="report-description" className="block text-sm font-medium mb-2 text-[var(--color-civic-ink)]">Detailed Description</label>
            <textarea 
              id="report-description"
              required
              rows={4}
              placeholder="Describe the problem accurately..."
              className="w-full flex rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-data-blue)]"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Submit Report
          </Button>
        </form>
      </Card>
    </div>
  );
}
