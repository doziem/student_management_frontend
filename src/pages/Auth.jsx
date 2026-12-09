import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiBookOpen } from "react-icons/fi";
import { isSupportedUser } from "../auth/session.js";
import { apiUrl } from "../services/request.js";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function Field({ label, name, type = "text", required = false, ...props }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}{!required && <span className="font-normal text-slate-400"> (optional)</span>}
      <input className={inputClass} name={name} type={type} required={required} {...props} />
    </label>
  );
}

export default function Auth({ mode }) {
  const isRegister = mode === "register";
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const body = {};
    for (const [key, value] of Object.entries(data)) {
      const normalized = key === "password" ? value : value.trim();
      if (normalized) body[key] = normalized;
    }

    if (Array.from(form.elements).some((field) => field.required && !body[field.name])) {
      setError("Please fill in all required fields.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(apiUrl(`/auth/${mode}`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to complete your request.");
      }
      if (isRegister) {
        navigate("/login", {
          replace: true,
          state: { message: "Account created. Sign in with your email and password." },
        });
      } else {
        if (typeof result.token !== "string" || !result.token || !isSupportedUser(result.user)) {
          throw new Error("The server returned an invalid sign-in response.");
        }
        sessionStorage.setItem("authToken", result.token);
        sessionStorage.setItem("authUser", JSON.stringify(result.user));
        navigate("/", { replace: true });
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to connect to the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto max-w-xl">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-slate-700">
          <span className="rounded-lg bg-indigo-600 p-2 text-white"><FiBookOpen size={20} /></span>
          Student Management
        </Link>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isRegister ? "Enter your details to join your school community." : "Sign in to your student management account."}
          </p>

          {!isRegister && location.state?.message && (
            <p role="status" className="mt-6 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
              {location.state.message}
            </p>
          )}
          {error && <p role="alert" className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && (
              <>
                <label className="block text-sm font-medium text-slate-700">
                  Register as
                  <select name="role" value={role} onChange={(event) => setRole(event.target.value)} className={inputClass}>
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                  </select>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="First name" name="first_name" autoComplete="given-name" required />
                  <Field label="Last name" name="last_name" autoComplete="family-name" required />
                </div>
                {role === "student" ? (
                  <Field key="student" label="Admission number" name="admission_no" required />
                ) : (
                  <Field key="teacher" label="Staff number" name="staff_no" required />
                )}
              </>
            )}
            <Field label="Email address" name="email" type="email" autoComplete="email" required />
            <Field label="Password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} minLength={8} required />
            {isRegister && <p className="!mt-1 text-xs text-slate-500">Password must be at least 8 characters.</p>}

            {isRegister && role === "student" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Gender <span className="font-normal text-slate-400">(optional)</span>
                    <select name="gender" defaultValue="" className={inputClass}>
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="others">Others</option>
                    </select>
                  </label>
                  <Field label="Date of birth" name="date_of_birth" type="date" />
                  <Field label="Guardian name" name="guardian_name" />
                  <Field label="Guardian phone" name="guardian_phone" type="tel" />
                </div>
                <Field label="Address" name="address" autoComplete="street-address" />
              </>
            )}
            {isRegister && role === "teacher" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
                <Field label="Qualification" name="qualification" />
              </div>
            )}
            <button type="submit" disabled={submitting} className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">
            {isRegister ? "Already have an account? " : "Don't have an account? "}
            <Link to={isRegister ? "/login" : "/register"} className="font-semibold text-indigo-600 hover:text-indigo-800">
              {isRegister ? "Sign in" : "Register"}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
