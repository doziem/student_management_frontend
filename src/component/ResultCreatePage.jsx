import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { getAllResultOptions, saveResult } from "../services/results.js";
import ResultForm from "./ResultForm.jsx";
import ResultRequestError from "./ResultRequestError.jsx";

export default function ResultCreatePage({ assignment = false, initialExamType = "" }) {
  const { user, invalid } = useOutletContext();
  const navigate = useNavigate();
  const selectedExamType = assignment ? "assignment" : initialExamType;
  const pageLabel = assignment ? "assignment" : selectedExamType || "result";
  const [options, setOptions] = useState(null);
  const [optionsError, setOptionsError] = useState(null);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [formVersion, setFormVersion] = useState(0);
  const canCreate = user?.role === "teacher" || user?.role === "admin";

  useEffect(() => {
    if (!canCreate) return undefined;
    const controller = new AbortController();
    getAllResultOptions(sessionStorage.getItem("authToken"), controller.signal)
      .then((items) => { setOptions(items); setOptionsError(null); })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setOptionsError(requestError);
          toast.error(requestError.message);
        }
      });
    return () => controller.abort();
  }, [canCreate, reload]);

  async function handleSave(data) {
    setBusy(true); setError(null);
    try {
      const records = Array.isArray(data) ? data : [data];
      await Promise.all(records.map((record) =>
        saveResult(sessionStorage.getItem("authToken"), record)));
      toast.success(records.length > 1
        ? `${pageLabel} recorded for ${records.length} students.`
        : `${pageLabel} recorded successfully.`);
      setFormVersion((value) => value + 1);
    } catch (requestError) {
      setError(requestError);
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl text-slate-900">
      <h1 className="text-xl font-bold sm:text-2xl">Create {pageLabel}</h1>
      {!user || !canCreate ? (
        <div className="mt-4">
          <p role={invalid ? "alert" : undefined} className="text-sm text-slate-600">
            {!user ? "Sign in as a teacher or admin to create results." : "Only teachers and admins can create results."}
          </p>
          <Link to={user ? "/result" : "/login"} className="mt-3 inline-block text-sm font-semibold text-indigo-600">
            {user ? "View results" : "Sign in"}
          </Link>
        </div>
      ) : (
        <>
          {error && <div className="mt-4"><ResultRequestError error={error} /></div>}
          {optionsError ? (
            <div className="mt-4"><ResultRequestError error={optionsError} />
              <button type="button" className="mt-2 block text-sm font-semibold text-indigo-600" onClick={() => { setOptionsError(null); setReload((value) => value + 1); }}>Retry loading result options</button>
            </div>
          ) : options === null ? <p className="mt-4 text-sm text-slate-600">Loading result options...</p> : (
            <ResultForm key={formVersion} options={options} editing={null}
              initialExamType={selectedExamType} showCancel busy={busy} saving={busy}
              onSave={handleSave} onCancel={() => navigate("/result")} role={user.role} />
          )}
          <Link to="/result" className="mt-4 inline-block text-sm font-semibold text-indigo-600">View results</Link>
        </>
      )}
    </div>
  );
}
