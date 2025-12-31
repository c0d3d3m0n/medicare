import clsx from "clsx";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import type { UserRole } from "../../types/api";

interface NavItem {
  label: string;
  to: string;
}

const commonItems: NavItem[] = [
  { label: "Dashboard", to: "/" },
  { label: "Appointments", to: "/appointments" },
  { label: "Reports", to: "/reports" },
  { label: "AI Assistant", to: "/ai" },
];

const roleSpecificItems = (role: UserRole | undefined): NavItem[] => {
  if (!role) return [];
  switch (role) {
    case "PATIENT":
      return commonItems;
    case "DOCTOR":
      return [
        { label: "Dashboard", to: "/" },
        { label: "Schedule", to: "/appointments" },
        { label: "Patients", to: "/patients" },
        { label: "Reports", to: "/reports" },
        { label: "AI Insights", to: "/ai" },
      ];
    case "LAB_TECH":
      return [
        { label: "Dashboard", to: "/" },
        { label: "Upload Reports", to: "/reports" },
      ];
    case "ADMIN":
      return [
        { label: "Overview", to: "/" },
        { label: "Users", to: "/admin/users" },
        { label: "Audit Logs", to: "/admin/audit-logs" },
      ];
    default:
      return commonItems;
  }
};

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const items = roleSpecificItems(user?.role);

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-title">Medicare Connect</span>
        <span className="sidebar__brand-caption">AI-Driven Healthcare Prototype</span>
      </div>
      <nav className="sidebar__nav">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => clsx("sidebar__link", isActive && "is-active")}
            end={item.to === "/"}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__footer">
        <p>{user?.email}</p>
        <p style={{ textTransform: "capitalize" }}>{user?.role?.toLowerCase()}</p>
      </div>
    </aside>
  );
};

