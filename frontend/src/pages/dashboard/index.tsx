import { useState, useEffect } from "react";
import { PlusCircle } from "lucide-react";
import { PageWrapper } from "../../components/layout/PageWrapper";
import { KpiStrip } from "./components/KpiStrip";
import { HeatmapView } from "./components/HeatmapView";
import { DashboardPanel } from "./components/DashboardPanel";
import type { DashboardIssue } from "./components/DashboardPanel";
import { CreateIssueModal } from "./components/CreateIssueModal";
import { useIssueStore } from "../../store/issueStore";

export function DashboardPage() {
  const [selectedIssue, setSelectedIssue] = useState<DashboardIssue | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { subscribeToIssues } = useIssueStore();

  useEffect(() => {
    // Ideally this comes from the authenticated user's org_id
    const unsubscribe = subscribeToIssues("demo_org");
    return () => {
      unsubscribe();
    };
  }, [subscribeToIssues]);

  return (
    <PageWrapper className="flex h-[calc(100vh-64px)] flex-col p-0 overflow-hidden">
      {/* KPI Strip - Always at top on desktop, scrolls on mobile */}
      <div className="hidden lg:block border-b border-border bg-surface p-4">
        <KpiStrip />
      </div>

      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Map Section (60% Desktop) */}
        <div className="relative h-[250px] w-full lg:h-full lg:flex-[3] border-r border-border bg-surface-elevated">
          {/* Mobile KPI Strip - Overlay or top scroll */}
          <div className="lg:hidden p-4 overflow-x-auto whitespace-nowrap bg-surface border-b border-border">
             <KpiStrip />
          </div>
          
          <HeatmapView onIssueClick={(issue) => setSelectedIssue(issue)} />
          
          {/* Floating Action Button for Mobile Create */}
          <div className="absolute bottom-4 right-4 lg:hidden">
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-data-blue text-white shadow-lg shadow-data-blue/30 active:scale-95 transition-transform"
            >
              <PlusCircle className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Panel Section (40% Desktop) */}
        <div className="flex-1 w-full lg:flex-[2] overflow-hidden">
          <DashboardPanel 
            selectedIssue={selectedIssue} 
            onCloseDetail={() => setSelectedIssue(null)}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
          />
        </div>
      </div>

      <CreateIssueModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </PageWrapper>
  );
}
