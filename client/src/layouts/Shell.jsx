import { useContext } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  NotebookText,
  LogOut,
} from "lucide-react";
import { Session } from "../context/Session";
import { Logo } from "../components/Common";
export default function Shell() {
  const { user, logout } = useContext(Session);
  return (
    <>
      <aside>
        <Logo />
        <nav>
          {[
            ["/", "Dashboard", LayoutDashboard],
            ["/readings", "Glucose readings", NotebookText],
            ["/reports", "Reports", ChartNoAxesCombined],
          ].map(([path, label, Icon]) => (
            <NavLink key={path} to={path}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="profile">
          <b>{user.name[0].toUpperCase()}</b>
          <span className="truncate">{user.name}</span>
          <button aria-label="Log out" title="Log out" onClick={logout}>
            <LogOut />
          </button>
        </div>
      </aside>
      <main className="workspace">
        <Outlet />
      </main>
    </>
  );
}
