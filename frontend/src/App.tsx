import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ReportPage from './pages/ReportPage';
import DashboardPage from './pages/DashboardPage';
import AuthPage from './pages/AuthPage';
import VolunteerTasksPage from './pages/VolunteerTasksPage';
import IssuesBoardPage from './pages/IssuesBoardPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import UploadCenterPage from './pages/UploadCenterPage';
import SuperAdminPage from './pages/SuperAdminPage';
import {
  AnalyticsPage,
  FieldSubmitPage,
  ImpactDashboardPage,
  PendingApprovalPage,
  SettingsPage,
  VolunteersPage,
} from './pages/CivicPages';

const homePhotos = [
  {
    src: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=900&q=82",
    alt: "Community volunteers coordinating relief work",
    label: "Volunteer dispatch",
  },
  {
    src: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=82",
    alt: "Community members receiving field support",
    label: "Field verification",
  },
  {
    src: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=82",
    alt: "People organizing donated supplies for local response",
    label: "Resource allocation",
  },
];

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[var(--color-civic-paper)]">
        {/* Navigation Bar Placeholder */}
        <header className="sticky top-0 z-50 glass-card px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-civic-ink)]">CivicAI</h1>
          </div>
          <nav className="flex gap-4 items-center">
            <Link to="/" className="text-sm font-medium hover:text-[var(--color-data-blue)] transition-colors">Home</Link>
            <Link to="/report" className="text-sm font-medium hover:text-[var(--color-data-blue)] transition-colors">Report Form</Link>
            <Link to="/impact" className="text-sm font-medium hover:text-[var(--color-data-blue)] transition-colors">Impact</Link>
            <Link to="/dashboard" className="text-sm font-medium hover:text-[var(--color-data-blue)] transition-colors">Heatmap</Link>
            <Link to="/issues" className="text-sm font-medium hover:text-[var(--color-data-blue)] transition-colors">Board</Link>
            <Link to="/upload" className="text-sm font-medium hover:text-[var(--color-data-blue)] transition-colors">Upload</Link>
            <Link to="/auth" className="civic-btn-primary h-9 px-4">Sign In</Link>
          </nav>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={
              <div className="space-y-12">
                <section className="grid min-h-[68vh] items-center gap-8 lg:grid-cols-[1fr_0.95fr]">
                  <div className="space-y-6">
                    <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-data-blue)]">Smart Resource Allocation</p>
                    <h2 className="text-5xl md:text-6xl font-extrabold max-w-3xl leading-tight text-[var(--color-civic-ink)]">
                      Transforming grassroots data into immediate impact.
                    </h2>
                    <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl font-body">
                      CivicAI converts field reports, survey scans, and urgent public needs into prioritized response tasks for verified volunteers.
                    </p>
                    <div className="flex flex-wrap gap-4 pt-2">
                      <Link to="/report" className="civic-btn-primary h-12 px-8 text-base">Submit a Community Need</Link>
                      <Link to="/auth" className="civic-btn-secondary h-12 px-8 text-base shadow-sm">Partner with CivicAI</Link>
                    </div>
                  </div>
                  <div className="relative min-h-[480px] overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#1A222D] text-white shadow-xl">
                    <img
                      src={homePhotos[0].src}
                      alt={homePhotos[0].alt}
                      className="absolute inset-0 h-full w-full object-cover opacity-70 saturate-[0.85]"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(13,17,23,.88),rgba(13,17,23,.34)),radial-gradient(circle_at_82%_20%,rgba(230,57,70,.48),transparent_22%),radial-gradient(circle_at_60%_70%,rgba(42,157,143,.36),transparent_26%)]" />
                    <div className="relative flex h-full min-h-[480px] flex-col justify-between p-6">
                      <p className="font-mono text-xs uppercase tracking-wider text-white/70">Live allocation model</p>
                      <div className="max-w-sm">
                        <p className="font-display text-4xl font-bold leading-tight text-white">From scattered reports to verified action.</p>
                        <div className="mt-6 grid grid-cols-3 gap-3 text-xs text-white/80">
                          <span className="border-t border-white/35 pt-3">Submit</span>
                          <span className="border-t border-white/35 pt-3">AI analyzes</span>
                          <span className="border-t border-white/35 pt-3">Dispatch</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
                <section className="grid gap-5 lg:grid-cols-3">
                  {homePhotos.map((photo) => (
                    <article key={photo.label} className="group overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
                      <div className="aspect-[4/3] overflow-hidden">
                         <img src={photo.src} alt={photo.alt} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      </div>
                      <div className="flex items-center justify-between p-4">
                        <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-text-secondary)]">{photo.label}</p>
                        <span className="h-2 w-2 rounded-full bg-[var(--color-active-green)]" aria-hidden="true" />
                      </div>
                    </article>
                  ))}
                </section>
                <section className="grid gap-4 md:grid-cols-3">
                  {[["3,482", "Issues reported"], ["612", "Volunteers active"], ["96", "Communities served"]].map(([value, label]) => (
                    <div key={label} className="border-t border-[var(--color-border)] py-5">
                      <p className="font-display text-4xl font-bold">{value}</p>
                      <p className="text-sm text-[var(--color-text-secondary)]">{label}</p>
                    </div>
                  ))}
                </section>
              </div>
            } />
            <Route path="/report" element={<ReportPage />} />
            <Route path="/impact" element={<ImpactDashboardPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/field-submit" element={<FieldSubmitPage />} />
            
            {/* Protected Routes (Volunteers & Admins) */}
            <Route element={<ProtectedRoute allowedRoles={['ngo_admin', 'volunteer', 'superadmin']} />}>
              <Route path="/volunteer-tasks" element={<VolunteerTasksPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/issues" element={<IssuesBoardPage />} />
            </Route>

            {/* Protected Routes (Admins Only) */}
            <Route element={<ProtectedRoute allowedRoles={['ngo_admin', 'superadmin']} />}>
              <Route path="/upload" element={<UploadCenterPage />} />
              <Route path="/volunteers" element={<VolunteersPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Protected Routes (Super Admin Only) */}
            <Route element={<ProtectedRoute allowedRoles={['superadmin']} />}>
              <Route path="/superadmin" element={<SuperAdminPage />} />
            </Route>

            <Route path="/pending-approval" element={<PendingApprovalPage />} />
            <Route path="/unauthorized" element={<PendingApprovalPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
