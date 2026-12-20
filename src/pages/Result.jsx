import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import NotFoundState from "../component/NotFoundState.jsx";
import PageError from "../component/PageError.jsx";
import ResultForm from "../component/ResultForm.jsx";
import ResultRequestError from "../component/ResultRequestError.jsx";
import Pagination from "../component/Pagination.jsx";
import {
  deleteResult,
  getAllResultOptions,
  getAllResults,
  saveResult,
} from "../services/results.js";

const buttonClass = "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60";

function friendlyLoadError(error) {
  return error?.status === 401
    ? "Your session has expired. Sign in again to continue."
    : "We couldn't load your results right now. Check your connection and try again.";
}

function Result() {
  const { user, invalid } = useOutletContext();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [page, setPage] = useState(1);
  const [options, setOptions] = useState(null);
  const [optionsError, setOptionsError] = useState(null);
  const [optionsReload, setOptionsReload] = useState(0);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);
  const canManageResults = user?.role === "teacher" || user?.role === "admin";
  const loadError = error || optionsError;

  useEffect(() => {
    if (!user) return undefined;
    const controller = new AbortController();
    getAllResults(sessionStorage.getItem("authToken"), controller.signal)
      .then((records) => {
        setResults(records);
        setError(null);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError);
          toast.error(friendlyLoadError(requestError));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [user, reload]);

  useEffect(() => {
    if (!canManageResults) return undefined;
    const controller = new AbortController();
    getAllResultOptions(sessionStorage.getItem("authToken"), controller.signal)
      .then((items) => { setOptions(items); setOptionsError(null); })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setOptionsError(requestError);
          toast.error(friendlyLoadError(requestError));
        }
      });
    return () => controller.abort();
  }, [canManageResults, optionsReload]);

  async function handleSave(data) {
    setBusy(true); setActionError(null);
    try {
      const saved = await saveResult(
        sessionStorage.getItem("authToken"),
        data,
        editing?.id,
      );
      setResults((items) => [
        ...items.filter((item) => item.id !== saved.id),
        saved,
      ]);
      setPage(1);
      toast.success("Result updated successfully.");
      setEditing(null);
    } catch (requestError) {
      setActionError(requestError);
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(result) {
    if (!window.confirm("Delete this result? This cannot be undone.")) return;
    setBusy(true); setActionError(null);
    try {
      await deleteResult(sessionStorage.getItem("authToken"), result.id);
      setResults((items) => items.filter((item) => item.id !== result.id));
      setPage(1);
      if (editing?.enrollment_id === result.enrollment_id &&
          editing?.subject_id === result.subject_id &&
          editing?.term === result.term) setEditing(null);
      toast.success("Result deleted successfully.");
    } catch (requestError) {
      setActionError(requestError);
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function retryLoading() {
    setError(null);
    setOptionsError(null);
    setPage(1);
    setLoading(true);
    setReload((value) => value + 1);
    setOptionsReload((value) => value + 1);
  }

  if (loadError) {
    return (
      <PageError
        error={loadError}
        title="Results are unavailable"
        description="We couldn't load your results right now. Check your connection and try again."
        onRetry={retryLoading}
      />
    );
  }

  const combinedResults = results;
  const pageSize = 20;
  const combinedPagination = {
    page,
    limit: pageSize,
    total: combinedResults.length,
    totalPages: Math.ceil(combinedResults.length / pageSize),
  };
  const visibleCombinedResults = combinedResults.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  return (
    <div className="mx-auto max-w-3xl text-slate-900">
      <h1 className="text-xl font-bold sm:text-2xl">Results</h1>
      {canManageResults && (
        <>
          {actionError && <div className="mt-4"><ResultRequestError error={actionError} /></div>}
          {options === null ? <p className="mt-4 text-sm text-slate-600">Loading result options...</p> :
            editing && (
              <ResultForm key={`${editing.enrollment_id}-${editing.subject_id}-${editing.term}`} options={options} editing={editing}
                showCancel busy={busy} saving={busy} onSave={handleSave}
                onCancel={() => { setEditing(null); setActionError(null); }} role={user.role} />
            )}
        </>
      )}
      {!user ? (
        <div className="mt-4">
          <p role={invalid ? "alert" : undefined} className="text-sm text-slate-600">
            {invalid ? "Your saved session is invalid. Sign in again." : "Sign in to view results."}
          </p>
          <Link to="/login" className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800">
            Sign in
          </Link>
        </div>
      ) : loading ? (
        <p className="mt-4 text-sm text-slate-600">Loading results...</p>
      ) : combinedResults.length === 0 ? (
        <div className="mt-6">
          <NotFoundState title="No results found" description="There are no results to display yet.">
            {canManageResults && (
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/result/new" className={buttonClass}>Create result</Link>
              </div>
            )}
          </NotFoundState>
        </div>
      ) : (
        <>
        {canManageResults && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/result/new" className={buttonClass}>Create result</Link>
          </div>
        )}
        <ul className="mt-6 space-y-3">
          {visibleCombinedResults.map((result) => (
            <li key={result.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">{result.subject_name} ({result.subject_code})</h2>
              <p className="text-sm text-slate-600">{result.class_name} - {result.academic_year}</p>
              <p className="text-sm text-slate-600">{result.student_first_name} {result.student_last_name}</p>
              <p className="mt-2 text-sm capitalize">{result.term} term</p>
              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <p>Test: <span className="font-semibold">{result.test_score} / 20</span></p>
                <p>Assignment: <span className="font-semibold">{result.assignment_score} / 20</span></p>
                <p>Exam: <span className="font-semibold">{result.exam_score} / 60</span></p>
              </div>
              <p className="mt-3 text-sm font-semibold">Total: {result.total_score} / 100</p>
              <p className="text-sm font-semibold">Grade: {result.grade}</p>
              {result.remarks && <p className="text-sm text-slate-600">{result.remarks}</p>}
              {canManageResults && (
                <div className="mt-3 flex gap-2">
                  <button type="button" disabled={busy || !options} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold disabled:opacity-60" onClick={() => {
                    if (!options.some((item) => item.enrollment_id === result.enrollment_id && item.subject_id === result.subject_id && item.term === result.term)) {
                      const message = "This student is no longer enrolled in the subject for this term.";
                      setActionError(new Error(message));
                      toast.error(message);
                      return;
                    }
                    setActionError(null); setEditing(result);
                  }}>Edit</button>
                  <button type="button" disabled={busy} className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 disabled:opacity-60" onClick={() => handleDelete(result)}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
        <Pagination
          pagination={combinedPagination}
          disabled={loading}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            setLoading(true);
          }}
        />
        </>
      )}
    </div>
  );
}

export default Result;
