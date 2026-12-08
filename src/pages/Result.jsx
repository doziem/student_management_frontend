import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import NotFoundState from "../component/NotFoundState.jsx";
import { getResults } from "../services/results.js";

function Result() {
  const { user, invalid } = useOutletContext();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!user) return undefined;
    const controller = new AbortController();
    getResults(sessionStorage.getItem("authToken"), controller.signal)
      .then((items) => {
        setResults(items);
        setError("");
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [user, reload]);

  return (
    <div className="mx-auto max-w-3xl text-slate-900">
      <h1 className="text-xl font-bold sm:text-2xl">Results</h1>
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
      ) : error ? (
        <div className="mt-4">
          <p role="alert" className="text-sm text-red-700">{error}</p>
          <button type="button" onClick={() => { setLoading(true); setReload((value) => value + 1); }} className="mt-2 text-sm font-semibold text-indigo-600">
            Try again
          </button>
        </div>
      ) : results.length === 0 ? (
        <div className="mt-6">
          <NotFoundState title="No results found" description="There are no results to display yet." />
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {results.map((result) => (
            <li key={result.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">{result.subject_name}</h2>
              <p className="text-sm text-slate-600">{result.class_name} - {result.academic_year}</p>
              {user.role !== "student" && (
                <p className="text-sm text-slate-600">{result.student_first_name} {result.student_last_name}</p>
              )}
              <p className="mt-2 text-sm capitalize">{result.term} term - {result.exam_type}</p>
              <p className="text-sm font-semibold">Score: {result.score} / {result.max_score}</p>
              {result.remarks && <p className="text-sm text-slate-600">{result.remarks}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Result;
