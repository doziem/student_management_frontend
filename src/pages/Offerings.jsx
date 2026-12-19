import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { getAllClassSubjects } from "../services/assignments.js";
import { getClasses } from "../services/classes.js";
import PageError from "../component/PageError.jsx";
import Pagination from "../component/Pagination.jsx";
import { HttpError } from "../services/request.js";

const terms = [
  { value: "first", label: "First term" },
  { value: "second", label: "Second term" },
  { value: "third", label: "Third term" },
];

export default function Offerings() {
  const { user, invalid } = useOutletContext();
  const navigate = useNavigate();
  const [offerings, setOfferings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    const controller = new AbortController();
    const token = sessionStorage.getItem("authToken");
    getClasses(token, controller.signal, page)
      .then(async ({ records: classes, pagination: metadata }) => {
        setPagination(metadata);
        const assignments = await Promise.all(
          classes.map((item) =>
            getAllClassSubjects(token, item.id, controller.signal)),
        );
        setOfferings(classes.map((item, index) => ({
          classItem: item,
          subjects: assignments[index],
        })));
        setError(null);
      })
      .catch((requestError) => {
        if (controller.signal.aborted) return;
        if (
          requestError instanceof HttpError &&
          requestError.status === 401 &&
          /token expired/i.test(requestError.message)
        ) {
          sessionStorage.removeItem("authToken");
          sessionStorage.removeItem("authUser");
          navigate("/login", { replace: true });
          return;
        }
        setError(requestError);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reload, user, navigate, page]);

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl text-slate-900">
        <h1 className="text-xl font-bold sm:text-2xl">Class and subject offerings</h1>
        <p role={invalid ? "alert" : undefined} className="mt-4 text-sm text-slate-600">
          {invalid
            ? "Your saved session is invalid. Sign in again."
            : "Sign in to view class and subject offerings."}
        </p>
        <Link to="/login" className="mt-3 inline-block text-sm font-semibold text-indigo-600">
          Sign in
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <PageError
        error={error}
        title="Class offerings are unavailable"
        description="We couldn't load the class and subject offerings right now. Check your connection and try again."
        authRequired={false}
        onRetry={() => {
          setLoading(true);
          setError(null);
          setReload((value) => value + 1);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl text-slate-900">
      <h1 className="text-xl font-bold sm:text-2xl">Class and subject offerings</h1>
      <p className="mt-2 text-sm text-slate-600">
        View the subjects offered for each class and term.
      </p>
      {loading ? (
        <p className="mt-6 text-sm text-slate-600">Loading class offerings...</p>
      ) : offerings.length === 0 ? (
        <p className="mt-6 text-sm text-slate-600">No classes are available.</p>
      ) : (
        <>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="bg-slate-50 text-sm text-slate-700">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Class</th>
                {terms.map(({ value, label }) => (
                  <th key={value} scope="col" className="px-4 py-3 font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {offerings.map(({ classItem, subjects }) => (
                <tr key={classItem.id}>
                  <th scope="row" className="px-4 py-4 align-top font-medium">
                    {classItem.name}
                    <span className="mt-1 block text-sm font-normal text-slate-500">
                      {classItem.academic_year}
                    </span>
                  </th>
                  {terms.map(({ value }) => {
                    const termSubjects = subjects.filter(
                      (item) => item.term === value,
                    );
                    return (
                      <td key={value} className="px-4 py-4 align-top">
                        {termSubjects.length > 0 ? (
                          <ul className="space-y-1 text-sm text-slate-700">
                            {termSubjects.map((item) => (
                              <li key={item.subject_id}>
                                {item.subject_name} ({item.subject_code})
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-sm text-slate-500">
                            No subjects offered
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          pagination={pagination}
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
