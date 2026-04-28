import { create } from 'zustand';

interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'superadmin' | 'ngo_admin' | 'field_worker' | 'volunteer' | 'public';
  org_id?: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
}));
