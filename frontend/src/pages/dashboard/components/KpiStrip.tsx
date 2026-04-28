import { useQuery } from "@tanstack/react-query";
import { collection, query, where, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { useAuth } from "../../../contexts/AuthContext";
import { StatCard, Skeleton } from "../../../components/ui";

export function KpiStrip() {
  const { orgId } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-kpis", orgId],
    queryFn: async () => {
      if (!orgId) return null;

      const issuesRef = collection(db, "issues");
      const volunteersRef = collection(db, "volunteers");

      // Get one week ago timestamp
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const oneWeekAgoTs = Timestamp.fromDate(oneWeekAgo);

      // Parallel fetches
      const [openSnap, assignedSnap, resolvedSnap, volunteersSnap] = await Promise.all([
        getDocs(query(issuesRef, where("orgId", "==", orgId), where("status", "==", "open"))),
        getDocs(query(issuesRef, where("orgId", "==", orgId), where("status", "==", "assigned"))),
        getDocs(query(issuesRef, where("orgId", "==", orgId), where("status", "==", "resolved"), where("resolved_at", ">=", oneWeekAgoTs.toDate().toISOString()))),
        getDocs(query(volunteersRef, where("orgId", "==", orgId), where("status", "==", "active")))
      ]);

      return {
        open: openSnap.size,
        assigned: assignedSnap.size,
        resolvedWeek: resolvedSnap.size,
        activeVolunteers: volunteersSnap.size
      };
    },
    refetchInterval: 30000, // 30 seconds
    enabled: !!orgId
  });

  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard 
        title="Open Issues" 
        value={stats.open} 
        description="Requiring attention"
      />
      <StatCard 
        title="Assigned Today" 
        value={stats.assigned} 
        description="In progress"
      />
      <StatCard 
        title="Resolved (Week)" 
        value={stats.resolvedWeek} 
        description="Completed past 7d"
      />
      <StatCard 
        title="Active Volunteers" 
        value={stats.activeVolunteers} 
        description="Available now"
      />
    </div>
  );
}
