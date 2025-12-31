import { Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export const AppLayout: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <TopBar user={user} />
        <main className="main-scroll">
          <div className="page-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

