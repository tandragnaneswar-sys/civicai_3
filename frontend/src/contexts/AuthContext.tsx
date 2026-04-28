/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signInWithRedirect, 
  signOut, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  getIdTokenResult
} from "firebase/auth";
import type { User } from "firebase/auth";
import { doc, getDoc, collection, query, where, getDocs, limit } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export type Role = "super_admin" | "ngo_admin" | "field_worker" | "volunteer" | "donor" | null;
export type Status = "pending_approval" | "active" | "suspended" | null;
type FirestoreUserData = {
  status?: string;
  role?: string;
  email?: string;
  orgId?: string;
};

interface AuthContextType {
  currentUser: User | null;
  userRole: Role;
  userStatus: Status;
  orgId: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<Role>(null);
  const [userStatus, setUserStatus] = useState<Status>(null);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          // Force refresh token to get latest claims
          const idTokenResult = await getIdTokenResult(user, true);
          
          console.log("DEBUG: Auth user email from Google:", `[${user.email}]`);
          console.log("DEBUG: Auth user UID from Google:", user.uid);

          // DIAGNOSTIC SCAN: Let's see what's actually in the collections!
          try {
            const diagUsers = await getDocs(query(collection(db, "users"), limit(3)));
            console.log("DIAGNOSTIC: 'users' collection samples:", diagUsers.docs.map(d => ({ id: d.id, data: d.data() })));
            
            const diagPending = await getDocs(query(collection(db, "pending_approval"), limit(3)));
            console.log("DIAGNOSTIC: 'pending_approval' collection samples:", diagPending.docs.map(d => ({ id: d.id, data: d.data() })));
          } catch (e) {
            console.warn("DIAGNOSTIC FAILED (probably rules):", e);
          }
          
          // 1. Check custom claims for role (Super Admin set claims)
          let role = (idTokenResult.claims.role as Role) || null;
          let status: Status = null;
          let matchedCollection = "none";
          let docData: FirestoreUserData | null = null;

          const normalizedEmail = user.email?.toLowerCase();
          
          // 2. Check 'users' collection (Primary by UID)
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            docData = userDoc.data() as FirestoreUserData;
            console.log("DEBUG: Match found in 'users' by UID. Data:", docData);
            status = normalizeStatus(docData.status) || "active";
            if (!role) role = docData.role as Role;
            matchedCollection = "users (UID)";
          } else {
            // 3. Check 'users' by email
            console.log("DEBUG: UID match failed. Querying 'users' where email == ", user.email);
            const emailQuery = query(collection(db, "users"), where("email", "==", user.email), limit(1));
            const emailSnap = await getDocs(emailQuery);
            
            if (!emailSnap.empty) {
              docData = emailSnap.docs[0].data() as FirestoreUserData;
              console.log("DEBUG: Match found in 'users' by email. Data:", docData);
              status = normalizeStatus(docData.status) || "active";
              if (!role) role = docData.role as Role;
              matchedCollection = "users (Email)";
            } else {
              // 4. Try normalized email lookup in 'users'
              console.log("DEBUG: Original email match failed. Querying 'users' where email == ", normalizedEmail);
              const normQuery = query(collection(db, "users"), where("email", "==", normalizedEmail), limit(1));
              const normSnap = await getDocs(normQuery);
              if (!normSnap.empty) {
                docData = normSnap.docs[0].data() as FirestoreUserData;
                console.log("DEBUG: Match found in 'users' by NORMALIZED email. Data:", docData);
                status = normalizeStatus(docData.status) || "active";
                if (!role) role = docData.role as Role;
                matchedCollection = "users (Normalized Email)";
              } else {
                // 5. Check 'pending_approval' by UID or Email
                console.log("DEBUG: No match in 'users'. Checking 'pending_approval' by UID...");
                const pendingDoc = await getDoc(doc(db, "pending_approval", user.uid));
                if (pendingDoc.exists()) {
                  docData = pendingDoc.data() as FirestoreUserData;
                  console.log("DEBUG: Match found in 'pending_approval' by UID. Data:", docData);
                  status = (docData.status === "pending" || docData.status === "pending_approval") 
                    ? "pending_approval" 
                    : "active";
                  if (!role) role = (docData.role as Role) || "ngo_admin";
                  matchedCollection = "pending_approval (UID)";
                } else {
                  console.log("DEBUG: Querying 'pending_approval' where email == ", user.email);
                  const pEmailQuery = query(collection(db, "pending_approval"), where("email", "==", user.email), limit(1));
                  const pEmailSnap = await getDocs(pEmailQuery);
                  if (!pEmailSnap.empty) {
                    docData = pEmailSnap.docs[0].data() as FirestoreUserData;
                    console.log("DEBUG: Match found in 'pending_approval' by email. Data:", docData);
                    status = (docData.status === "pending" || docData.status === "pending_approval") 
                      ? "pending_approval" 
                      : "active";
                    if (!role) role = (docData.role as Role) || "ngo_admin";
                    matchedCollection = "pending_approval (Email)";
                  } else {
                    console.log("DEBUG: Querying 'pending_approval' where email == ", normalizedEmail);
                    const pnQuery = query(collection(db, "pending_approval"), where("email", "==", normalizedEmail), limit(1));
                    const pnSnap = await getDocs(pnQuery);
                    if (!pnSnap.empty) {
                      docData = pnSnap.docs[0].data() as FirestoreUserData;
                      console.log("DEBUG: Match found in 'pending_approval' by NORMALIZED email. Data:", docData);
                      status = (docData.status === "pending" || docData.status === "pending_approval") 
                        ? "pending_approval" 
                        : "active";
                      if (!role) role = (docData.role as Role) || "ngo_admin";
                      matchedCollection = "pending_approval (Normalized Email)";
                    }
                  }
                }
              }
            }
          }

          console.log("DEBUG: Final Result", { role, status, matchedCollection, hasData: !!docData });
          setUserRole(role);
          setUserStatus(status);
          setOrgId((idTokenResult.claims.orgId as string) || null);
        } catch (error) {
          console.error("DEBUG ERROR: Full exception trace", error);
        }
      } else {
        setCurrentUser(null);
        setUserRole(null);
        setUserStatus(null);
        setOrgId(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (error: unknown) {
      throw new Error(mapAuthError(getAuthErrorCode(error)), { cause: error });
    }
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        await signInWithRedirect(auth, provider);
      } else {
        await signInWithPopup(auth, provider);
      }
    } catch (error: unknown) {
      throw new Error(mapAuthError(getAuthErrorCode(error)), { cause: error });
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error: unknown) {
      throw new Error(mapAuthError(getAuthErrorCode(error)), { cause: error });
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: unknown) {
      throw new Error(mapAuthError(getAuthErrorCode(error)), { cause: error });
    }
  };

  const value = {
    currentUser,
    userRole,
    userStatus,
    orgId,
    loading,
    login,
    loginWithGoogle,
    logout,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="flex h-screen items-center justify-center bg-civic-paper">
          <svg className="h-8 w-8 animate-spin text-data-blue" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

function mapAuthError(code: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Incorrect email or password.";
    case "auth/email-already-in-use":
      return "This email is already registered.";
    case "auth/weak-password":
      return "Password should be at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/network-request-failed":
      return "Network error. Please check your connection.";
    default:
      return "An unexpected error occurred. Please try again.";
  }
}

function normalizeStatus(status: string | undefined): Status {
  if (status === "pending") return "pending_approval";
  if (status === "pending_approval" || status === "active" || status === "suspended") return status;
  return null;
}

function getAuthErrorCode(error: unknown): string {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code?: unknown }).code)
    : "unknown";
}
