import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  FiAward,
  FiBookOpen,
  FiHome,
  FiMail,
  FiSettings,
  FiUsers,
} from "react-icons/fi";
import { parseSession } from "../auth/session.js";

const navItems = [
  { to: "/", label: "Dashboard", Icon: FiHome, end: true },
  { to: "/class", label: "Class", Icon: FiUsers },
  { to: "/subject", label: "Subject", Icon: FiBookOpen },
  { to: "/result", label: "Result", Icon: FiAward },
  { to: "/messages", label: "Messages", Icon: FiMail },
  { to: "/settings", label: "Settings", Icon: FiSettings },
];

const linkClass = ({ isActive }) =>
  `flex items-center px-3 py-2 mt-2 text-gray-100 hover:bg-gray-700 ${
    isActive ? "bg-gray-700" : ""
  }`;

const Layout = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [session, setSession] = useState(
    () => parseSession(sessionStorage.getItem("authToken"), sessionStorage.getItem("authUser")),
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Spacer keeps content beside the icon rail while the sidebar overlays when expanded */}
      <div className="w-16 shrink-0" />
      {isExpanded && (
        <button
          type="button"
          aria-label="Collapse navigation menu"
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setIsExpanded(false)}
        />
      )}
      <aside
        id="main-navigation"
        className={`fixed inset-y-0 left-0 z-30 flex flex-col bg-gray-800 transition-[width] ${
          isExpanded ? "w-56" : "w-16"
        }`}
        aria-label="Main navigation"
      >
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls="main-navigation"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex h-16 w-full items-center justify-center bg-gray-900 font-bold uppercase text-white hover:bg-gray-950"
        >
          Main
        </button>
        <div className="flex flex-col flex-1 overflow-y-auto">
          <nav className="flex-1 px-2 py-4 bg-gray-800">
            {navItems.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                title={label}
                aria-label={label}
                onClick={() => setIsExpanded(false)}
                className={linkClass}
              >
                <Icon className="h-6 w-6 shrink-0" />
                {isExpanded && <span className="ml-3 truncate">{label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 sm:px-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <input
              aria-label="Search"
              className="w-full min-w-0 rounded-md border px-3 py-2 sm:px-4"
              type="text"
              placeholder="Search"
            />
          </div>
          {session.hasToken ? (
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem("authToken");
                sessionStorage.removeItem("authUser");
                setSession({ user: null, hasToken: false, invalid: false });
              }}
              className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Sign out
            </button>
          ) : (
            <Link to="/login" className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
              Sign in
            </Link>
          )}
        </header>
        <main className="flex-1 p-4 sm:p-6">
          <Outlet context={session} />
        </main>
      </div>
    </div>
  );
};

export default Layout;
