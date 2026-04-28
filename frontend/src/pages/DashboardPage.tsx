import { useState, type MouseEvent, type WheelEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useIssueStore } from '../store/issueStore';

const mockChartData = [
  { time: '08:00', issues: 12 },
  { time: '10:00', issues: 19 },
  { time: '12:00', issues: 15 },
  { time: '14:00', issues: 28 },
  { time: '16:00', issues: 22 },
  { time: '18:00', issues: 35 },
];

const heatmapPoints = [
  { label: 'Water shortage', x: '24%', y: '31%', size: 150, color: 'rgba(230,57,70,.56)' },
  { label: 'Health cluster', x: '61%', y: '24%', size: 118, color: 'rgba(230,57,70,.48)' },
  { label: 'Food support', x: '72%', y: '58%', size: 136, color: 'rgba(233,196,106,.52)' },
  { label: 'Volunteer cover', x: '42%', y: '68%', size: 164, color: 'rgba(42,157,143,.42)' },
  { label: 'Survey backlog', x: '33%', y: '48%', size: 96, color: 'rgba(69,123,157,.48)' },
];

const satelliteImage =
  'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1600&q=82';

function CivicHeatmap() {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const clampZoom = (value: number) => Math.min(2.6, Math.max(1, value));
  const updateZoom = (direction: 1 | -1) => {
    setZoom((current) => clampZoom(Number((current + direction * 0.2).toFixed(2))));
  };
  const resetMap = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setDragStart(null);
  };
  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    setZoom((current) => clampZoom(Number((current + (event.deltaY < 0 ? 0.12 : -0.12)).toFixed(2))));
  };
  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    setDragStart({ x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y });
  };
  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!dragStart) return;
    setPan({
      x: dragStart.panX + event.clientX - dragStart.x,
      y: dragStart.panY + event.clientY - dragStart.y,
    });
  };
  const stopDrag = () => setDragStart(null);

  return (
    <div
      className={`relative h-[560px] min-h-[460px] overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#10161D] shadow-inner lg:h-full ${dragStart ? 'cursor-grabbing' : 'cursor-grab'}`}
      role="application"
      aria-label="Interactive satellite heatmap. Use mouse wheel or controls to zoom, and drag to pan."
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={stopDrag}
      onMouseLeave={stopDrag}
    >
      <div
        className="absolute inset-0 origin-center transition-transform duration-100 ease-out"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
      >
        <img
          src={satelliteImage}
          alt="Satellite view map of a dense city response zone"
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-cover opacity-80 saturate-[.62] contrast-[1.08]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,17,23,.18),rgba(13,17,23,.72)),linear-gradient(90deg,rgba(13,17,23,.58),rgba(13,17,23,.08),rgba(13,17,23,.46))]" />
        <div className="absolute inset-0 mix-blend-screen opacity-35 [background-image:linear-gradient(rgba(245,240,232,.13)_1px,transparent_1px),linear-gradient(90deg,rgba(245,240,232,.13)_1px,transparent_1px)] [background-size:72px_72px]" />
        <div className="absolute left-[7%] top-[19%] h-[2px] w-[88%] rotate-[14deg] bg-[#F5F0E8]/28 shadow-[0_0_18px_rgba(245,240,232,.22)]" />
        <div className="absolute left-[3%] top-[59%] h-[2px] w-[92%] -rotate-[10deg] bg-[#F5F0E8]/20" />
        <div className="absolute left-[49%] top-0 h-full w-[2px] rotate-[8deg] bg-[#F5F0E8]/18" />
        <div className="absolute left-[17%] top-0 h-full w-[2px] -rotate-[18deg] bg-[#F5F0E8]/14" />

        {heatmapPoints.map((point) => (
          <button
            key={point.label}
            type="button"
            aria-label={point.label}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[.5px] transition-transform hover:scale-110 focus:scale-110"
            style={{
              left: point.x,
              top: point.y,
              width: point.size,
              height: point.size,
              background: `radial-gradient(circle, ${point.color} 0%, ${point.color} 28%, transparent 68%)`,
            }}
          />
        ))}
      </div>
      <div className="absolute right-5 top-5 rounded border border-white/15 bg-[#0D1117]/72 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-white/70 backdrop-blur">
        Satellite View
      </div>

      <div className="absolute left-6 top-6 rounded-md border border-white/15 bg-[#0D1117]/82 px-4 py-3 text-white shadow-xl backdrop-blur">
        <p className="font-mono text-[11px] uppercase tracking-wider text-white/60">Live heatmap · satellite layer</p>
        <h3 className="mt-1 font-display text-2xl font-bold text-white">Nagpur response zone</h3>
        <p className="mt-1 max-w-xs text-xs text-white/68">Aerial context with CivicAI overlays. Red means urgent unresolved need; green means volunteer coverage.</p>
        <div className="mt-3 flex gap-2 text-[10px] uppercase tracking-wider text-white/64">
          <span className="rounded border border-white/15 px-2 py-1">Imagery</span>
          <span className="rounded border border-white/15 px-2 py-1">Heat</span>
          <span className="rounded border border-white/15 px-2 py-1">Coverage</span>
        </div>
      </div>

      <div className="absolute right-5 top-20 overflow-hidden rounded-md border border-white/15 bg-[#0D1117]/82 text-white shadow-xl backdrop-blur">
        <button
          type="button"
          aria-label="Zoom in satellite map"
          className="block h-10 w-10 border-b border-white/15 text-xl leading-none hover:bg-white/10 focus:bg-white/10"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={() => updateZoom(1)}
        >
          +
        </button>
        <button
          type="button"
          aria-label="Zoom out satellite map"
          className="block h-10 w-10 border-b border-white/15 text-xl leading-none hover:bg-white/10 focus:bg-white/10"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={() => updateZoom(-1)}
        >
          -
        </button>
        <button
          type="button"
          aria-label="Reset satellite map"
          className="block h-10 w-10 font-mono text-[10px] uppercase hover:bg-white/10 focus:bg-white/10"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={resetMap}
        >
          R
        </button>
      </div>

      <div className="absolute bottom-28 right-5 rounded border border-white/15 bg-[#0D1117]/72 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-white/65 backdrop-blur">
        Zoom {Math.round(zoom * 100)}%
      </div>

      <div className="absolute bottom-6 left-6 right-6 grid gap-3 rounded-md border border-white/15 bg-[#0D1117]/82 p-4 text-white backdrop-blur sm:grid-cols-3">
        {[
          ['12', 'critical reports', 'bg-[var(--color-urgent-red)]'],
          ['45', 'assigned tasks', 'bg-[var(--color-pending-amber)]'],
          ['124', 'active volunteers', 'bg-[var(--color-active-green)]'],
        ].map(([value, label, dot]) => (
          <div key={label} className="flex items-center gap-3">
            <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
            <div>
              <p className="font-display text-2xl font-bold leading-none text-white">{value}</p>
              <p className="mt-1 text-xs text-white/60">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {

  const activities = useIssueStore(state => state.issues).slice(0, 10);
  const navigate = useNavigate();

  const downloadReport = () => {
    const report = [
      'CivicAI Zone Authority Report',
      `Generated: ${new Date().toLocaleString()}`,
      '',
      'Critical Issues: 12',
      'Assigned: 45',
      'Resolved Today: 89',
      'Active Volunteers: 124',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'civicai-zone-report.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-80px)] w-full overflow-hidden">
      
      {/* Left Data Pane */}
      <div className="w-full lg:w-5/12 p-6 flex flex-col gap-6 overflow-y-auto">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-[var(--color-civic-ink)]">Zone Authority</h2>
          <Button size="sm" onClick={downloadReport}>Download Report</Button>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="p-4 border-l-4 border-l-[var(--color-urgent-red)]">
            <p className="text-sm text-[var(--color-text-secondary)] font-medium">Critical Issues</p>
            <h3 className="text-3xl font-display text-[var(--color-civic-ink)] mt-1">12</h3>
          </Card>
          <Card className="p-4 border-l-4 border-l-[var(--color-pending-amber)]">
            <p className="text-sm text-[var(--color-text-secondary)] font-medium">Assigned</p>
            <h3 className="text-3xl font-display text-[var(--color-civic-ink)] mt-1">45</h3>
          </Card>
          <Card className="p-4 border-l-4 border-l-[var(--color-active-green)]">
            <p className="text-sm text-[var(--color-text-secondary)] font-medium">Resolved Today</p>
            <h3 className="text-3xl font-display text-[var(--color-civic-ink)] mt-1">89</h3>
          </Card>
          <Card className="p-4 border-l-4 border-l-[var(--color-data-blue)]">
            <p className="text-sm text-[var(--color-text-secondary)] font-medium">Active Volunteers</p>
            <h3 className="text-3xl font-display text-[var(--color-civic-ink)] mt-1">124</h3>
          </Card>
        </div>

        {/* Action Panel */}
        <div className="flex gap-3">
           <Button variant="secondary" className="flex-1" onClick={() => navigate('/upload')}>Upload Survey</Button>
           <Button variant="secondary" className="flex-1" onClick={() => navigate('/volunteers')}>Add Volunteer</Button>
        </div>

        {/* Trends Chart */}
        <Card className="p-5 flex-grow min-h-[220px]">
          <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-4 uppercase tracking-wider">Reports Influx</h3>
          <ResponsiveContainer width="100%" height="80%">
            <AreaChart data={mockChartData}>
              <XAxis dataKey="time" stroke="var(--color-border)" fontSize={12} tickLine={false} />
              <YAxis stroke="var(--color-border)" fontSize={12} tickLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="issues" stroke="var(--color-data-blue)" fill="var(--color-data-blue)" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Recent Activity */}
        <Card className="p-5">
           <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-4 uppercase tracking-wider">Live Activity</h3>
           <div className="space-y-4">
             {activities.length === 0 ? <p className="text-sm text-[var(--color-text-secondary)]">No recent activity detected.</p> : null}
             {activities.map((act) => (
               <div key={act.id} className="flex justify-between items-start border-b border-[var(--color-border)] pb-3 last:border-0 last:pb-0">
                  <div className="text-sm text-[var(--color-civic-ink)] font-medium pr-4">
                     {act.title || act.description_raw || `New issue reported in ${act.category}`}
                  </div>
                  <div className="text-xs text-[var(--color-text-secondary)] whitespace-nowrap">
                     {act.urgency_label && (
                       <span className={`inline-block px-2 py-1 rounded text-white ${act.urgency_label === 'high' ? 'bg-[var(--color-urgent-red)]' : 'bg-[var(--color-pending-amber)]'}`}>
                         {act.urgency_label.toUpperCase()}
                       </span>
                     )}
                  </div>
               </div>
             ))}
           </div>
        </Card>
      </div>

      {/* Right Map Pane */}
      <div className="w-full bg-[var(--color-border)] p-4 lg:w-7/12 lg:p-0">
        <CivicHeatmap />
      </div>

    </div>
  );
}
