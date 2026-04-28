import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useIssueStore } from '../store/issueStore';

const STAGES = [
  { id: 'pending_review', label: 'Pending AI Review' },
  { id: 'open', label: 'Open / Unassigned' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'resolved', label: 'Resolved' }
];

export default function IssuesBoardPage() {
  const issues = useIssueStore(state => state.issues);
  const addIssue = useIssueStore(state => state.addIssue);
  const updateIssueStatus = useIssueStore(state => state.updateIssueStatus);

  const handleMoveStatus = (issueId: string, currentStatus: string, direction: 'next' | 'prev') => {
    const currentIndex = STAGES.findIndex(s => s.id === currentStatus);
    if (currentIndex === -1) return;
    
    let newIndex = currentIndex;
    if (direction === 'next' && currentIndex < STAGES.length - 1) newIndex++;
    if (direction === 'prev' && currentIndex > 0) newIndex--;
    
    if (newIndex !== currentIndex) {
      updateIssueStatus(issueId, STAGES[newIndex].id);
    }
  };

  const handleCreateIssue = () => {
    addIssue({
      id: `MAN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      title: 'Manual field escalation',
      description_raw: 'Created from the issues board for coordinator review.',
      description_ai_summary: 'Manual issue staged locally and ready for assignment.',
      category: 'infrastructure',
      urgency_score: 7,
      urgency_label: 'medium',
      status: 'pending_review',
      created_at: Date.now(),
    });
  };

  return (
    <div className="h-[calc(100vh-80px)] p-6 overflow-hidden flex flex-col">
      <div className="mb-6 flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-3xl font-display text-[var(--color-civic-ink)]">Issues Pipeline</h2>
          <p className="text-[var(--color-text-secondary)] font-medium">Tracking {issues.length} active civic issues across the organization.</p>
        </div>
        <Button variant="primary" onClick={handleCreateIssue}>Create Issue Manually</Button>
      </div>

      <div className="flex gap-6 overflow-x-auto h-full pb-4 items-start">
        {STAGES.map((stage, sIdx) => {
          const colIssues = issues.filter(i => (i.status || 'open') === stage.id);
          
          return (
            <div key={stage.id} className="min-w-[320px] w-[320px] max-h-full flex flex-col">
               <div className="flex justify-between items-center mb-4 sticky top-0 bg-[var(--color-civic-paper)] pb-2 z-10 border-b border-[var(--color-border)]">
                 <h3 className="font-semibold text-lg text-[var(--color-civic-ink)]">{stage.label}</h3>
                 <span className="bg-[var(--color-surface)] border border-[var(--color-border)] text-xs font-bold px-2 py-1 rounded-full">
                    {colIssues.length}
                 </span>
               </div>
               
               <div className="flex-1 overflow-y-auto space-y-4 pr-1 snap-y pb-24">
                 {colIssues.length === 0 && (
                   <div className="border-2 border-dashed border-[var(--color-border)] rounded-xl p-8 text-center text-sm font-medium text-[var(--color-text-secondary)]">
                      Empty
                   </div>
                 )}
                 {colIssues.map(issue => (
                   <Card key={issue.id} className="p-4 snap-start border-l-4" style={{borderLeftColor: issue.urgency_score > 7 ? 'var(--color-urgent-red)' : 'var(--color-data-blue)'}}>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--color-text-secondary)]">#{issue.id.slice(0,5)} • {issue.category || 'General'}</span>
                      </div>
                      <h4 className="font-bold text-[var(--color-civic-ink)] mb-1 leading-tight">{issue.title || 'Untitled Report'}</h4>
                      <p className="text-sm text-[var(--color-text-secondary)] mb-4 line-clamp-2">{issue.description_ai_summary || issue.description_raw}</p>
                      
                      <div className="flex justify-between items-center pt-3 border-t border-[var(--color-border)] gap-2">
                         <Button 
                           variant="ghost" 
                           size="sm" 
                           className="flex-1 text-[10px] uppercase font-bold tracking-wider h-8"
                           disabled={sIdx === 0}
                           onClick={() => handleMoveStatus(issue.id, stage.id, 'prev')}
                         >
                           ← Back
                         </Button>
                         <Button 
                           variant="secondary" 
                           size="sm" 
                           className="flex-1 text-[10px] uppercase font-bold tracking-wider h-8 border-transparent bg-[var(--color-data-blue)]/10 text-[var(--color-data-blue)] hover:bg-[var(--color-data-blue)] hover:text-white"
                           disabled={sIdx === STAGES.length - 1}
                           onClick={() => handleMoveStatus(issue.id, stage.id, 'next')}
                         >
                           Forward →
                         </Button>
                      </div>
                   </Card>
                 ))}
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
