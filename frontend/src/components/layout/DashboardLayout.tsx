import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useAuth } from "../../contexts/AuthContext";

export function DashboardLayout() {
  const { userRole, logout } = useAuth();
  const sidebarRole =
    userRole === "super_admin" || userRole === "volunteer" ? userRole : "ngo_admin";
  
  // Dummy data for now
  const breadcrumbs = [{ label: "Dashboard", href: "/dashboard" }];
  const unreadNotifications = 3;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-civic-paper">
      <Sidebar role={sidebarRole} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header 
          breadcrumbs={breadcrumbs} 
          unreadNotifications={unreadNotifications} 
          onLogout={logout}
        />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
