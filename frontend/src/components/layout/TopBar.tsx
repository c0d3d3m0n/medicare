import { Button } from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";
import type { User } from "../../types/api";

interface TopBarProps {
  user: User | null;
}

export const TopBar: React.FC<TopBarProps> = ({ user }) => {
  const { logout } = useAuth();

  return (
    <header className="topbar">
      <div>
        <h1 className="topbar__title">Hello, {user?.first_name || user?.username || "Guest"}</h1>
        <p className="topbar__subtitle">Welcome back to Medicare Connect</p>
      </div>
      <Button variant="secondary" onClick={logout}>
        Log out
      </Button>
    </header>
  );
};

