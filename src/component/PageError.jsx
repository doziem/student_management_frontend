import { Link } from "react-router-dom";
import { FiAlertTriangle, FiArrowLeft, FiRefreshCw } from "react-icons/fi";
import { HttpError } from "../services/request.js";

export default function PageError({
  error,
  title,
  description,
  onRetry,
  authRequired = true,
}) {
  const authenticationRequired =
    authRequired && error instanceof HttpError && error.status === 401;

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center text-slate-900">
      <div className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
        <div className="h-2 bg-gradient-to-r from-indigo-600 via-blue-500 to-cyan-400" />
        <div className="px-6 py-10 text-center sm:px-10 sm:py-14">
          <span className="mx-auto inline-flex rounded-2xl bg-red-50 p-4 text-red-600 ring-1 ring-red-100">
            <FiAlertTriangle size={28} aria-hidden="true" />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">
            {authenticationRequired ? "Session required" : "Service unavailable"}
          </p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            {authenticationRequired ? "Your session has expired" : title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
            {authenticationRequired
              ? "Sign in again to securely continue using this page."
              : description}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {authenticationRequired ? (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Sign in
              </Link>
            ) : (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
              >
                <FiRefreshCw aria-hidden="true" /> Try again
              </button>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FiArrowLeft aria-hidden="true" /> Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
