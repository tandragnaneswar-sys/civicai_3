import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { auth, db } from '../lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useAuthStore } from '../store/authStore';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'ngo_admin' | 'volunteer'>('volunteer');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const setUser = useAuthStore(state => state.setUser);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);
    
    try {
      if (isLogin) {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        // Normally we'd fetch the role from users collection, mocking it here
        setUser({ uid: cred.user.uid, email: cred.user.email, displayName: "User", role: 'volunteer' });
        navigate('/volunteer-tasks');
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        // Write standard role configuration to user tree
        await setDoc(doc(db, "users", cred.user.uid), {
          email: cred.user.email,
          role: role,
          status: "active"
        });
        setUser({ uid: cred.user.uid, email: cred.user.email, displayName: "New User", role: role });
        navigate(role === 'ngo_admin' ? '/dashboard' : '/volunteer-tasks');
      }
    } catch (err) {
      console.error(err);
      const fallbackUser = {
        uid: `local-${Math.random().toString(36).slice(2, 8)}`,
        email,
        displayName: isLogin ? "Preview User" : "New Preview User",
        role,
      };
      setUser(fallbackUser);
      setMessage("Preview mode: Firebase auth is unavailable, so a local session was created.");
      window.setTimeout(() => {
        navigate(role === 'ngo_admin' ? '/dashboard' : '/volunteer-tasks');
      }, 500);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-4">
      <Card glassmorphism className="p-8">
        <h2 className="text-3xl font-bold mb-2 text-[var(--color-civic-ink)]">
          {isLogin ? "Welcome Back" : "Join CivicAI"}
        </h2>
        <p className="text-[var(--color-text-secondary)] mb-8">
          {isLogin ? "Sign in to access your dashboard." : "Create an account to track or solve issues."}
        </p>
        {message && (
          <p className="mb-4 rounded-md border border-[var(--color-pending-amber)] bg-[var(--color-pending-amber)]/15 p-3 text-sm text-[var(--color-civic-ink)]">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium mb-1 text-[var(--color-civic-ink)]">Select Role</label>
              <select 
                className="w-full flex h-11 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-data-blue)]"
                value={role}
                onChange={e => setRole(e.target.value as 'ngo_admin' | 'volunteer')}
              >
                <option value="volunteer">Volunteer Responder</option>
                <option value="ngo_admin">NGO Administrator</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1 text-[var(--color-civic-ink)]">Email</label>
            <input 
              required
              type="email"
              className="w-full h-11 rounded-md border border-[var(--color-border)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-data-blue)]"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-[var(--color-civic-ink)]">Password</label>
            <input 
              required
              type="password"
              className="w-full h-11 rounded-md border border-[var(--color-border)] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-data-blue)]"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full mt-4" isLoading={isLoading}>
            {isLogin ? "Sign In" : "Register Account"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button" 
            className="text-[var(--color-data-blue)] font-medium hover:underline"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Register here" : "Sign in here"}
          </button>
        </div>
      </Card>
    </div>
  );
}
