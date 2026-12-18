import { Link, useOutletContext } from "react-router-dom";
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiGrid,
  FiMail,
  FiSettings,
  FiUsers,
} from "react-icons/fi";

const dashboards = {
  student: {
    label: "Student",
    title: "Your learning, in one place.",
    description: "Find your classes, subjects and results from your student dashboard.",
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
    <div className="mx-auto max-w-6xl text-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{dashboard.label} dashboard</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Welcome back</h1>
          <p className="mt-1 break-all text-sm text-slate-600">{user.email}</p>
        </div>
        <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {dashboard.label} account
        </span>
      </div>

      <section className="mt-7 rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
        <div className="flex items-start gap-4">
          <span className="rounded-xl bg-white/10 p-3"><FiGrid size={24} /></span>
          <div>
            <h2 className="text-xl font-semibold">{dashboard.title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{dashboard.description}</p>
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="dashboard-sections">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="dashboard-sections" className="text-lg font-bold">Your workspace</h2>
            <p className="mt-1 text-sm text-slate-600">Choose a section to get started.</p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dashboard.sections.map(({ title, description, to, Icon }) => (
            <Link key={to} to={to} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md">
              <span className="inline-flex rounded-lg bg-indigo-50 p-2.5 text-indigo-600"><Icon size={20} /></span>
              <div className="mt-5 flex items-center justify-between gap-2">
                <h3 className="font-semibold">{title}</h3>
                <FiArrowRight className="text-slate-400 group-hover:text-indigo-600" />
              </div>
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Classes and subjects are available on their respective pages.
        </p>
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Quick links</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/messages" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"><FiMail /> Messages</Link>
          <Link to="/settings" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"><FiSettings /> Settings</Link>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
