import { Link, useOutletContext } from "react-router-dom";
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiGrid,
  FiLayers,
  FiShield,
  FiSettings,
  FiUser,
  FiUsers,
} from "react-icons/fi";

const dashboards = {
  student: {
    label: "Student",
    title: "Your learning, in one place.",
    description: "Find your classes, subjects and results from your student dashboard.",
    eyebrow: "Student workspace",
    primary: { label: "View my results", to: "/result" },
    stats: [
      { label: "My classes", value: "Enrolled", Icon: FiUsers },
      { label: "My subjects", value: "Current", Icon: FiBookOpen },
      { label: "My results", value: "Available", Icon: FiAward },
    ],
    sections: [
      { title: "My classes", description: "Open the class page.", to: "/class", Icon: FiUsers },
      { title: "My subjects", description: "Open the subject page.", to: "/subject", Icon: FiBookOpen },
      { title: "My results", description: "Open the result page.", to: "/result", Icon: FiAward },
      { title: "My enrollment", description: "Enroll in classes and subjects.", to: "/enrollment", Icon: FiUsers },
    ],
  },
  teacher: {
    label: "Teacher",
    title: "Your teaching workspace.",
    description: "Access the class, subject and result sections from your teacher dashboard.",
    eyebrow: "Teaching workspace",
    primary: { label: "Create a result", to: "/result/new" },
    stats: [
      { label: "Assigned classes", value: "Focused", Icon: FiUsers },
      { label: "Assigned subjects", value: "Current", Icon: FiBookOpen },
      { label: "Result tools", value: "Ready", Icon: FiAward },
    ],
    sections: [
      { title: "Classes", description: "Open the class page.", to: "/class", Icon: FiUsers },
      { title: "Subjects", description: "Open the subject page.", to: "/subject", Icon: FiBookOpen },
      { title: "Results", description: "Open the result page.", to: "/result", Icon: FiAward },
    ],
  },
  admin: {
    label: "Admin",
    title: "Your school workspace.",
    description: "Access the school management sections from your admin dashboard.",
    eyebrow: "Administration workspace",
    primary: { label: "Manage enrollment", to: "/enrollment" },
    stats: [
      { label: "School classes", value: "Manage", Icon: FiUsers },
      { label: "Subjects", value: "Configure", Icon: FiBookOpen },
      { label: "System access", value: "Full", Icon: FiShield },
    ],
    sections: [
      { title: "Classes", description: "Open the class page.", to: "/class", Icon: FiUsers },
      { title: "Subjects", description: "Open the subject page.", to: "/subject", Icon: FiBookOpen },
      { title: "Results", description: "Open the result page.", to: "/result", Icon: FiAward },
      { title: "Enrollment", description: "Manage student enrollments.", to: "/enrollment", Icon: FiUsers },
    ],
  },
};

function Dashboard() {
  const { user, invalid } = useOutletContext();

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 text-slate-900">
        <h1 className="text-2xl font-bold">Welcome to Student Management</h1>
        <p className="mt-3 text-sm text-slate-600" role={invalid ? "alert" : undefined}>
          {invalid
            ? "Your saved session is invalid. Sign out and sign in again to see your dashboard."
            : "Sign in to see the dashboard for your account."}
        </p>
        <Link to="/login" className="mt-6 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
          Sign in
        </Link>
      </div>
    );
  }

  const dashboard = dashboards[user.role];
  return (
    <div className="mx-auto max-w-7xl text-slate-900">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-900 px-6 py-8 text-white shadow-2xl shadow-indigo-950/20 sm:px-10 sm:py-10 lg:px-12">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="inline-flex rounded-xl bg-white/10 p-2.5 ring-1 ring-white/15">
                <FiGrid size={22} aria-hidden="true" />
              </span>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">{dashboard.eyebrow}</p>
            </div>
            <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{dashboard.title}</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-indigo-100/80 sm:text-base">{dashboard.description}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to={dashboard.primary.to} className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:bg-cyan-200">
                {dashboard.primary.label}<FiArrowRight aria-hidden="true" />
              </Link>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-indigo-100">
                <FiCheckCircle className="text-cyan-300" aria-hidden="true" /> Secure role-based workspace
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">{dashboard.label} account</p>
            <p className="mt-2 max-w-xs break-all text-sm font-medium text-white">{user.email}</p>
            <div className="mt-4 flex items-center gap-2 text-xs text-cyan-200">
              <span className="h-2 w-2 rounded-full bg-cyan-300" /> Session active
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3" aria-label="Workspace overview">
        {dashboard.stats.map(({ label, value, Icon }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><Icon size={20} aria-hidden="true" /></span>
              <FiLayers className="text-slate-300" aria-hidden="true" />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-8" aria-labelledby="dashboard-sections">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="dashboard-sections" className="text-lg font-bold">Your workspace</h2>
            <p className="mt-1 text-sm text-slate-600">Choose a section to get started.</p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {dashboard.sections.map(({ title, description, to, Icon }) => (
            <Link key={to} to={to} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-950/5">
              <span className="inline-flex rounded-xl bg-gradient-to-br from-indigo-50 to-cyan-50 p-3 text-indigo-600"><Icon size={21} /></span>
              <div className="mt-5 flex items-center justify-between gap-2">
                <h3 className="font-semibold">{title}</h3>
                <FiArrowRight className="text-slate-400 group-hover:text-indigo-600" />
              </div>
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-bold">Account & preferences</h2>
            <p className="mt-1 text-sm text-slate-500">Manage your profile and workspace settings.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/profile" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold hover:border-indigo-300 hover:bg-indigo-50"><FiUser /> Profile</Link>
            <Link to="/settings" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold hover:border-indigo-300 hover:bg-indigo-50"><FiSettings /> Settings</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
