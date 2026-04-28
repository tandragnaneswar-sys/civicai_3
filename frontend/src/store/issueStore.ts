import { create } from 'zustand';
import { collection, onSnapshot, query, orderBy, where, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface Issue {
  id: string;
  title: string;
  description_raw: string;
  description_ai_summary: string;
  category: string;
  urgency_score: number;
  urgency_label: string;
  status: string;
  created_at: number | any;
  org_id?: string;
  [key: string]: unknown;
}

interface IssueStore {
  issues: Issue[];
  loading: boolean;
  error: string | null;
  subscribeToIssues: (orgId: string) => () => void;
  addIssue: (issue: Omit<Issue, 'id' | 'created_at'>) => Promise<void>;
  updateIssueStatus: (issueId: string, status: string) => Promise<void>;
}

export const useIssueStore = create<IssueStore>((set) => ({
  issues: [],
  loading: false,
  error: null,
  subscribeToIssues: (orgId: string) => {
    set({ loading: true });
    const q = query(
      collection(db, 'issues'),
      where('org_id', '==', orgId),
      orderBy('created_at', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const issues: Issue[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Issue[];
      
      set({ issues, loading: false, error: null });
    }, (error) => {
      console.error("Firestore Error:", error);
      set({ error: error.message, loading: false });
    });

    return unsubscribe;
  },
  addIssue: async (issueData) => {
    try {
      await addDoc(collection(db, 'issues'), {
        ...issueData,
        created_at: serverTimestamp()
      });
    } catch (error: any) {
      console.error("Error adding issue:", error);
      set({ error: error.message });
    }
  },
  updateIssueStatus: async (issueId, status) => {
    try {
      const issueRef = doc(db, 'issues', issueId);
      await updateDoc(issueRef, { status });
    } catch (error: any) {
      console.error("Error updating issue status:", error);
      set({ error: error.message });
    }
  }
}));
