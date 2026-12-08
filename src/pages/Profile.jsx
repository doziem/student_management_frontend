import { Link, useOutletContext } from "react-router-dom";

function Profile() {
  const { user, invalid } = useOutletContext();

  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-900">
        <h1 className="text-2xl font-bold">Your profile</h1>
        <p className="mt-2 text-sm text-slate-600" role={invalid ? "alert" : undefined}>
          {invalid
            ? "Your saved session is invalid. Sign in again to view your profile."
            : "Sign in to view your profile."}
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
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-900">
      <h1 className="text-2xl font-bold">Your profile</h1>
      <dl className="mt-6 space-y-4">
        <div>
          <dt className="text-sm font-medium text-slate-500">Email</dt>
          <dd className="mt-1 break-all text-sm">{user.email}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-slate-500">Account type</dt>
          <dd className="mt-1 text-sm capitalize">{user.role}</dd>
        </div>
      </dl>
    </section>
  );
}

export default Profile;
