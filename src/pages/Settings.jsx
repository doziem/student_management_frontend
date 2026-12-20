import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import {
  FiCheck,
  FiChevronRight,
  FiMonitor,
  FiRefreshCw,
  FiSave,
  FiShield,
  FiUser,
} from "react-icons/fi";
import { toast } from "react-toastify";

const defaultPreferences = {
  density: "comfortable",
  reduceMotion: false,
};

function preferenceKey(email) {
  return `student-management.preferences.${email}`;
}

function readPreferences(email) {
  const defaults = { ...defaultPreferences };
  if (!email) return { preferences: defaults, error: "" };
  try {
    const stored = localStorage.getItem(preferenceKey(email));
    if (!stored) return { preferences: defaults, error: "" };
    const parsed = JSON.parse(stored);
    return {
      preferences: {
        density:
          parsed.density === "compact" ? "compact" : defaults.density,
        reduceMotion: Boolean(parsed.reduceMotion),
      },
      error: "",
    };
  } catch {
    return {
      preferences: defaults,
      error: "Saved preferences could not be read. Defaults were restored.",
    };
  }
}

function applyPreferences(preferences) {
  document.documentElement.dataset.density = preferences.density;
  document.documentElement.classList.toggle(
    "reduce-motion",
    preferences.reduceMotion,
  );
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-semibold text-slate-900">{label}</span>
        <span className="mt-1 block text-sm leading-5 text-slate-500">
          {description}
        </span>
      </span>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-indigo-600" : "bg-slate-300"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const { user, invalid } = useOutletContext();
  const navigate = useNavigate();
  const [state, setState] = useState(() => readPreferences(user?.email));
  const [storageError, setStorageError] = useState(state.error);
  const [saved, setSaved] = useState(false);
  const preferences = state.preferences;

  useEffect(() => {
    applyPreferences(preferences);
  }, [preferences]);

  function updatePreference(key, value) {
    setSaved(false);
    setState((current) => ({
      ...current,
      preferences: { ...current.preferences, [key]: value },
    }));
  }

  function savePreferences() {
    try {
      localStorage.setItem(
        preferenceKey(user.email),
        JSON.stringify(preferences),
      );
      setStorageError("");
      setSaved(true);
      toast.success("Workspace preferences saved.");
    } catch {
      const message = "Preferences could not be saved in this browser.";
      setStorageError(message);
      toast.error(message);
    }
  }

  function resetPreferences() {
    try {
      localStorage.removeItem(preferenceKey(user.email));
      setState({ preferences: { ...defaultPreferences }, error: "" });
      setStorageError("");
      setSaved(false);
      toast.success("Workspace preferences reset.");
    } catch {
      const message = "Preferences could not be reset in this browser.";
      setStorageError(message);
      toast.error(message);
    }
  }

  function signOut() {
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("authUser");
    toast.success("Signed out successfully.");
    navigate("/login", { replace: true });
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 sm:p-8">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p role={invalid ? "alert" : undefined} className="mt-3 text-sm text-slate-600">
          {invalid
            ? "Your saved session is invalid. Sign in again."
            : "Sign in to manage workspace settings."}
        </p>
        <Link
          to="/login"
          className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Sign in
        </Link>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-6xl text-slate-900">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
          Workspace controls
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Manage your account session and browser-level workspace preferences.
        </p>
      </div>

      {storageError && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {storageError}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 lg:sticky lg:top-6">
          <nav aria-label="Settings sections" className="space-y-1">
            {[
              { href: "#account", label: "Account", Icon: FiUser },
              { href: "#workspace", label: "Workspace", Icon: FiMonitor },
              { href: "#security", label: "Security", Icon: FiShield },
            ].map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <span className="flex items-center gap-2">
                  <Icon aria-hidden="true" />
                  {label}
                </span>
                <FiChevronRight aria-hidden="true" className="text-slate-400" />
              </a>
            ))}
          </nav>
        </aside>

        <div className="space-y-6">
          <section id="account" className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <FiUser aria-hidden="true" size={21} />
              </span>
              <div>
                <h2 className="text-lg font-bold">Account</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Information supplied by your active session.
                </p>
              </div>
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Email
                </dt>
                <dd className="mt-1 break-all text-sm font-semibold">{user.email}</dd>
              </div>
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Role
                </dt>
                <dd className="mt-1 text-sm font-semibold capitalize">{user.role}</dd>
              </div>
            </dl>
            <Link
              to="/profile"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View profile <FiChevronRight aria-hidden="true" />
            </Link>
          </section>

          <section id="workspace" className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
                <FiMonitor aria-hidden="true" size={21} />
              </span>
              <div>
                <h2 className="text-lg font-bold">Workspace preferences</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Preferences are saved in this browser for your account.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              <fieldset>
                <legend className="text-sm font-semibold text-slate-900">
                  Interface density
                </legend>
                <p className="mt-1 text-sm text-slate-500">
                  Choose how much spacing appears around workspace content.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {[
                    { value: "comfortable", label: "Comfortable", description: "More breathing room" },
                    { value: "compact", label: "Compact", description: "More content on screen" },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`cursor-pointer rounded-xl border p-4 ${
                        preferences.density === option.value
                          ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="density"
                        value={option.value}
                        checked={preferences.density === option.value}
                        onChange={() => updatePreference("density", option.value)}
                        className="sr-only"
                      />
                      <span className="block text-sm font-semibold">{option.label}</span>
                      <span className="mt-1 block text-xs text-slate-500">
                        {option.description}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="border-t border-slate-200 pt-6">
                <Toggle
                  checked={preferences.reduceMotion}
                  onChange={(value) => updatePreference("reduceMotion", value)}
                  label="Reduce motion"
                  description="Minimize interface animations and transitions."
                />
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={savePreferences}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {saved ? <FiCheck aria-hidden="true" /> : <FiSave aria-hidden="true" />}
                {saved ? "Saved" : "Save preferences"}
              </button>
              <button
                type="button"
                onClick={resetPreferences}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <FiRefreshCw aria-hidden="true" /> Reset defaults
              </button>
            </div>
          </section>

          <section id="security" className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="rounded-xl bg-amber-50 p-3 text-amber-700">
                <FiShield aria-hidden="true" size={21} />
              </span>
              <div>
                <h2 className="text-lg font-bold">Security and session</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Sign out of this browser session when you finish.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <div>
                <p className="text-sm font-semibold">Current browser session</p>
                <p className="mt-1 text-sm text-slate-500">
                  Your token and account details are stored in this browser tab.
                </p>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Sign out
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
