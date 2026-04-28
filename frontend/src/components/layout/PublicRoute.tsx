import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function PublicRoute() {
  const { currentUser, userStatus, loading } = useAuth();

  if (loading) return null;

  if (currentUser) {
    console.log("DEBUG: PublicRoute - User is logged in", { userStatus });
    if (userStatus === "pending_approval") {
      console.log("DEBUG: PublicRoute - Redirecting to /pending-approval");
      return <Navigate to="/pending-approval" replace />;
    }
    
    // If status is still loading/null, don't redirect to dashboard yet.
    if (userStatus === null) {
      console.log("DEBUG: PublicRoute - userStatus is null, staying on Auth page");
      return <Outlet />;
    }

    console.log("DEBUG: PublicRoute - Redirecting to /dashboard");
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
