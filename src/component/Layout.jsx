import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  FiAward,
  FiBookOpen,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiHome,
  FiMenu,
  FiSettings,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { parseSession } from "../auth/session.js";

const navItems = [
  {
    to: "/",
    label: "Dashboard",
    Icon: FiHome,
    end: true,
    roles: ["admin", "teacher", "student"],
  },
  {
    to: "/offerings",
    label: "Offerings",
    Icon: FiBookOpen,
    isPublic: true,
  },
  {
    to: "/class",
    label: "Class",
    Icon: FiUsers,
    roles: ["admin", "teacher", "student"],
  },
  {
    to: "/subject",
    label: "Subject",
    Icon: FiBookOpen,
    roles: ["admin", "teacher", "student"],
  },
  {
    to: "/result",
    label: "Result",
    Icon: FiAward,
    roles: ["admin", "teacher", "student"],
  },
  {
    to: "/enrollment",
    label: "Enrollment",
    Icon: FiUsers,
    roles: ["admin", "student"],
  },
  {
    to: "/settings",
    label: "Settings",
    Icon: FiSettings,
    roles: ["admin", "teacher", "student"],
  },
];

const linkClass = ({ isActive }) =>
  `flex items-center px-3 py-2.5 rounded-xl text-slate-300 hover:bg-white/10 hover:text-white ${
    isActive ? "bg-indigo-500/20 text-cyan-300" : ""
  }`;

const Layout = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [searchState, setSearchState] = useState({ query: "", pathname: "" });
  const accountMenuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(() =>
    parseSession(
      sessionStorage.getItem("authToken"),
      sessionStorage.getItem("authUser"),
    ),
  );
  const visibleNavItems = navItems.filter(
    ({ roles, isPublic }) =>
      isPublic || (session.user && roles.includes(session.user.role)),
  );
  const searchQuery =
    searchState.pathname === location.pathname ? searchState.query : "";
  const settingsNavItem = visibleNavItems.find(({ to }) => to === "/settings");
  const mainNavItems = visibleNavItems.filter(({ to }) => to !== "/settings");
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const searchResults = normalizedSearch
    ? visibleNavItems.filter(({ label }) =>
        label.toLowerCase().includes(normalizedSearch),
      )
    : [];

  useEffect(() => {
    if (!isAccountMenuOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setIsAccountMenuOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsAccountMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isAccountMenuOpen]);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <div className="hidden w-16 shrink-0 md:block" />
      {isExpanded && (
        <button
          type="button"
          aria-label="Collapse navigation menu"
          className="fixed inset-0 z-[9998] bg-black/50 md:hidden"
          onClick={() => setIsExpanded(false)}
        />
      )}
      <aside
        id="main-navigation"
        className={`fixed inset-y-0 left-0 z-[9999] flex w-56 flex-col bg-slate-950 transition-[width,transform] md:translate-x-0 ${
          isExpanded ? "translate-x-0" : "-translate-x-full md:w-16"
        }`}
        aria-label="Main navigation"
      >
        <button
          type="button"
          aria-label={
            isExpanded ? "Collapse navigation menu" : "Expand navigation menu"
          }
          title={
            isExpanded ? "Collapse navigation menu" : "Expand navigation menu"
          }
          aria-expanded={isExpanded}
          aria-controls="main-navigation"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="flex h-16 w-full items-center justify-center border-b border-white/10 bg-slate-950 font-bold uppercase text-white hover:bg-slate-900"
        >
          {isExpanded ? (
            <FiChevronLeft aria-hidden="true" className="h-6 w-6" />
          ) : (
            <FiChevronRight
              aria-hidden="true"
              className="hidden h-6 w-6 md:block"
            />
          )}
        </button>
        <div className="flex flex-1 flex-col overflow-y-auto">
          <nav className="flex flex-1 flex-col px-2 py-4">
            {mainNavItems.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                title={label}
                aria-label={label}
                onClick={() => setIsExpanded(false)}
                className={({ isActive }) => `${linkClass({ isActive })} mt-2`}
              >
                <Icon className="h-6 w-6 shrink-0" />
                {isExpanded && <span className="ml-3 truncate">{label}</span>}
              </NavLink>
            ))}
            {settingsNavItem && (
              <NavLink
                to={settingsNavItem.to}
                end={settingsNavItem.end}
                title={settingsNavItem.label}
                aria-label={settingsNavItem.label}
                onClick={() => setIsExpanded(false)}
                className={({ isActive }) =>
                  `${linkClass({ isActive })} mt-auto`
                }
              >
                <settingsNavItem.Icon
                  aria-hidden="true"
                  className="h-6 w-6 shrink-0"
                />
                {isExpanded && (
                  <span className="ml-3 truncate">{settingsNavItem.label}</span>
                )}
              </NavLink>
            )}
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative z-[10001] shrink-0 border-b border-slate-200/80 bg-white/90 px-3 py-3 backdrop-blur sm:px-4">
          <div className="flex items-center gap-2 pb-2">
            <button
              type="button"
              aria-label="Open navigation menu"
              title="Open navigation menu"
              aria-controls="main-navigation"
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded(true)}
              className="inline-flex shrink-0 items-center justify-center rounded-md p-2 text-gray-700 hover:bg-gray-100 md:hidden"
            >
              <FiMenu aria-hidden="true" className="h-6 w-6" />
            </button>
            <div aria-hidden="true" className="hidden flex-1 md:block" />
            <nav
              aria-label="Primary navigation"
              className="hidden min-w-0 flex-[2] overflow-x-auto md:block"
            >
              <div className="flex w-max min-w-full justify-center gap-1">
                {mainNavItems.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `shrink-0 rounded-md px-3 py-2 text-sm font-medium ${
                        isActive
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-gray-600 hover:bg-gray-100"
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </div>
            </nav>
            <div
              className="relative z-[10001] flex flex-1 justify-end"
              ref={accountMenuRef}
            >
              <button
                type="button"
                aria-label="Open account menu"
                aria-haspopup="menu"
                aria-expanded={isAccountMenuOpen}
                onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
                className="inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                <FiUser aria-hidden="true" />
                <FiChevronDown aria-hidden="true" />
              </button>
              {isAccountMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account options"
                  className="absolute right-0 top-full z-[10001] mt-1 min-w-40 rounded-md border border-gray-200 bg-white p-1 shadow-lg"
                >
                  <Link
                    role="menuitem"
                    to="/profile"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Profile
                  </Link>
                  <Link
                    role="menuitem"
                    to="/settings"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Settings
                  </Link>
                  {session.hasToken ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        sessionStorage.removeItem("authToken");
                        sessionStorage.removeItem("authUser");
                        setSession({
                          user: null,
                          hasToken: false,
                          invalid: false,
                        });
                        setIsAccountMenuOpen(false);
                        toast.success("Signed out successfully.");
                      }}
                      className="block w-full rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Sign out
                    </button>
                  ) : (
                    <Link
                      role="menuitem"
                      to="/login"
                      onClick={() => setIsAccountMenuOpen(false)}
                      className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Sign in
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
          <form
            className="relative flex items-center"
            onSubmit={(event) => {
              event.preventDefault();
              if (searchResults.length > 0) {
                navigate(searchResults[0].to);
                setSearchState({ query: "", pathname: location.pathname });
              }
            }}
          >
            <input
              aria-label="Search navigation"
              aria-controls="navigation-search-results"
              aria-expanded={Boolean(normalizedSearch)}
              className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 sm:px-4"
              type="search"
              placeholder="Search navigation"
              value={searchQuery}
              onChange={(event) =>
                setSearchState({
                  query: event.target.value,
                  pathname: location.pathname,
                })
              }
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setSearchState({ query: "", pathname: location.pathname });
                }
              }}
            />
            {normalizedSearch && (
              <div
                id="navigation-search-results"
                role="listbox"
                aria-label="Navigation search results"
                className="absolute left-0 right-0 top-full z-[10000] mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
              >
                {searchResults.length > 0 ? (
                  searchResults.map(({ to, label }) => (
                    <button
                      key={to}
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => {
                        navigate(to);
                        setSearchState({
                          query: "",
                          pathname: location.pathname,
                        });
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      {label}
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-2 text-sm text-slate-500">
                    No navigation pages found.
                  </p>
                )}
              </div>
            )}
          </form>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          <Outlet context={session} />
        </main>
      </div>
    </div>
  );
};

export default Layout;
