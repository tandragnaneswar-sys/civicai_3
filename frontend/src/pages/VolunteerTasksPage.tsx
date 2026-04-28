import { useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/authStore';
import { useIssueStore } from '../store/issueStore';
import { useNavigate } from 'react-router-dom';

export default function VolunteerTasksPage() {
  const user = useAuthStore(state => state.user);
  const navigate = useNavigate();
  const tasks = useIssueStore(state => state.issues).filter(i => i.urgency_score > 3);
  const updateIssueStatus = useIssueStore(state => state.updateIssueStatus);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
  }, [user, navigate]);

  return (
    <div className="max-w-md mx-auto p-4 space-y-6">
      <div className="mt-4 mb-8">
        <h2 className="text-3xl font-display text-[var(--color-civic-ink)]">Nearby Tasks</h2>
        <p className="text-[var(--color-text-secondary)] font-medium text-sm">You have {tasks.length} pending requests within your 5km radius.</p>
      </div>

      <div className="space-y-4">
        {tasks.length === 0 ? (
           <Card className="p-8 text-center text-[var(--color-text-secondary)]">No nearby community distress identified visually yet. Rest easy!</Card>
        ) : null}

        {tasks.map(task => (
          <Card key={task.id} className="p-5 flex flex-col justify-between border-l-4" style={{borderLeftColor: task.urgency_label === 'high' ? 'var(--color-urgent-red)' : 'var(--color-pending-amber)'}}>
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs uppercase font-bold tracking-wider text-[var(--color-text-secondary)]">{task.category || 'General'}</span>
                {task.urgency_label === 'high' && <span className="bg-[var(--color-urgent-red)]/10 text-[var(--color-urgent-red)] text-xs font-bold px-2 py-1 rounded">URGENT</span>}
              </div>
              <h3 className="font-semibold text-[var(--color-civic-ink)] mb-1 text-lg leading-tight">{task.title || `Issue #${task.id.slice(0,6)}`}</h3>
              <p className="text-sm text-[var(--color-text-secondary)] mb-4">{task.description_raw}</p>
            </div>
            
            <div className="flex gap-2 mt-4 pt-4 border-t border-[var(--color-border)]">
              <Button
                size="sm"
                className="flex-1 bg-[var(--color-active-green)] hover:brightness-110"
                onClick={() => updateIssueStatus(task.id, 'in_progress')}
              >
                Accept Match
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={() => updateIssueStatus(task.id, 'open')}
              >
                Decline
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
