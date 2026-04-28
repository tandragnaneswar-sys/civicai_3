import { useState, useEffect } from "react";
import { collection, query, where, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { useAuth } from "../../../contexts/AuthContext";
import { Button, Badge } from "../../../components/ui";
import { Activity, Info, Zap, UploadCloud, UserPlus, PlusCircle, MapPin, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export interface DashboardIssue {
  id: string;
  title: string;
  category: string;
  status: string;
  urgency_score: number;
  description?: string;
  ai_summary?: string;
  location_name?: string;
}

interface ActivityItem {
  id: string;
  type?: string;
  title?: string;
  description?: string;
  timestamp?: { toDate?: () => Date };
}

interface DashboardPanelProps {
  selectedIssue: DashboardIssue | null;
  onCloseDetail: () => void;
  onOpenCreateModal: () => void;
}

export function DashboardPanel({ selectedIssue, onCloseDetail, onOpenCreateModal }: DashboardPanelProps) {
  const [activeTab, setActiveTab] = useState<"activity" | "detail" | "actions">("activity");
  const { orgId } = useAuth();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const navigate = useNavigate();

  const visibleTab = selectedIssue && activeTab !== "actions" ? "detail" : activeTab;

  useEffect(() => {
    if (!orgId) return;

    const q = query(
      collection(db, "activities"),
      where("orgId", "==", orgId),
      orderBy("timestamp", "desc"),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setActivities(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as ActivityItem)));
    });

    return () => unsubscribe();
  }, [orgId]);

  return (
    <div className="flex h-full flex-col bg-surface overflow-hidden">
      {/* Tab Navigation */}
      <div className="flex border-b border-border px-2">
        <button
          onClick={() => setActiveTab("activity")}
          className={`flex flex-1 items-center justify-center space-x-2 py-4 text-sm font-medium transition-colors border-b-2 ${
            visibleTab === "activity" ? "border-data-blue text-data-blue" : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          <Activity className="h-4 w-4" />
          <span>Activity</span>
        </button>
        <button
          onClick={() => setActiveTab("detail")}
          className={`flex flex-1 items-center justify-center space-x-2 py-4 text-sm font-medium transition-colors border-b-2 ${
            visibleTab === "detail" ? "border-data-blue text-data-blue" : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          <Info className="h-4 w-4" />
          <span>Detail</span>
        </button>
        <button
          onClick={() => setActiveTab("actions")}
          className={`flex flex-1 items-center justify-center space-x-2 py-4 text-sm font-medium transition-colors border-b-2 ${
            visibleTab === "actions" ? "border-data-blue text-data-blue" : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          <Zap className="h-4 w-4" />
          <span>Actions</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {visibleTab === "activity" && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary/60">Real-time Feed</h3>
            <ul className="space-y-4">
              {activities.map((activity) => (
                <li key={activity.id} className="relative pl-6 border-l-2 border-border/50 pb-4 last:pb-0">
                  <span className={`absolute -left-1.5 top-0 h-3 w-3 rounded-full ${
                    activity.type === 'report' ? 'bg-urgent-red' : 
                    activity.type === 'resolve' ? 'bg-active-green' : 'bg-data-blue'
                  }`} />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-text-primary">{activity.title}</span>
                    <span className="text-sm text-text-secondary mt-1">{activity.description}</span>
                    <span className="mt-2 text-xs text-text-secondary/60">
                      {activity.timestamp?.toDate ? activity.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                    </span>
                  </div>
                </li>
              ))}
              {activities.length === 0 && (
                <div className="text-center py-8 text-text-secondary opacity-50">
                  <Activity className="mx-auto h-8 w-8 mb-2" />
                  <p className="text-sm italic">No recent activity detected</p>
                </div>
              )}
            </ul>
          </div>
        )}

        {visibleTab === "detail" && (
          <div className="space-y-6">
            {!selectedIssue ? (
              <div className="text-center py-20 text-text-secondary opacity-50">
                <MapPin className="mx-auto h-12 w-12 mb-4" />
                <p>Select a pin on the map to view issue details</p>
              </div>
            ) : (
              <div className="animate-in slide-in-from-right duration-300">
                <div className="flex items-start justify-between mb-4">
                  <Badge variant={selectedIssue.urgency_score > 7 ? "critical" : "high"}>
                    Urgency: {selectedIssue.urgency_score}/10
                  </Badge>
                  <button onClick={onCloseDetail} className="text-text-secondary hover:text-text-primary">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <h2 className="text-xl font-display font-bold text-civic-ink mb-2">{selectedIssue.title}</h2>
                <div className="flex items-center space-x-2 mb-6">
                  <Badge variant="category">{selectedIssue.category}</Badge>
                  <span className="text-xs text-text-secondary">• {selectedIssue.status.toUpperCase()}</span>
                </div>
                
                <div className="bg-surface-elevated rounded-lg p-4 mb-6 border border-border">
                  <h4 className="text-xs font-bold uppercase text-text-secondary mb-2">AI Summary</h4>
                  <p className="text-sm text-text-primary leading-relaxed">{selectedIssue.ai_summary || selectedIssue.description}</p>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center space-x-3 text-sm">
                    <MapPin className="h-4 w-4 text-data-blue" />
                    <span className="text-text-secondary">{selectedIssue.location_name || "Detected Location"}</span>
                  </div>
                </div>

                <Button variant="primary" className="w-full">Assign Volunteer</Button>
                <Button variant="ghost" className="w-full mt-2 text-urgent-red hover:bg-urgent-red/5">Report False Information</Button>
              </div>
            )}
          </div>
        )}

        {visibleTab === "actions" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-secondary/60 mb-2">Quick Actions</h3>
            <button 
              onClick={() => navigate("/upload")}
              className="flex w-full items-center space-x-4 rounded-xl border border-border p-4 hover:bg-surface-elevated transition-all group"
            >
              <div className="rounded-lg bg-data-blue/10 p-3 text-data-blue group-hover:scale-110 transition-transform">
                <UploadCloud className="h-6 w-6" />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-bold text-text-primary">Upload Survey</span>
                <span className="text-xs text-text-secondary">Process OCR from physical forms</span>
              </div>
            </button>

            <button 
              className="flex w-full items-center space-x-4 rounded-xl border border-border p-4 hover:bg-surface-elevated transition-all group"
            >
              <div className="rounded-lg bg-active-green/10 p-3 text-active-green group-hover:scale-110 transition-transform">
                <UserPlus className="h-6 w-6" />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-bold text-text-primary">Add Volunteer</span>
                <span className="text-xs text-text-secondary">Onboard new field workers</span>
              </div>
            </button>

            <button 
              onClick={onOpenCreateModal}
              className="flex w-full items-center space-x-4 rounded-xl border border-border p-4 hover:bg-surface-elevated transition-all group"
            >
              <div className="rounded-lg bg-pending-amber/10 p-3 text-pending-amber group-hover:scale-110 transition-transform">
                <PlusCircle className="h-6 w-6" />
              </div>
              <div className="flex flex-col text-left">
                <span className="font-bold text-text-primary">Create Issue</span>
                <span className="text-xs text-text-secondary">Manually report a new incident</span>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
