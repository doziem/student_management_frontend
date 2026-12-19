import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { HttpError } from "../services/request.js";
import NotFoundState from "./NotFoundState.jsx";
import PageError from "./PageError.jsx";
import Pagination from "./Pagination.jsx";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const buttonClass =
  "rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60";
const terms = [
  { value: "first", label: "First term" },
  { value: "second", label: "Second term" },
  { value: "third", label: "Third term" },
];

function friendlyLoadError(error, pluralLabel) {
  if (error instanceof HttpError && error.status === 401) {
    return "Your session has expired. Sign in again to continue.";
  }
  return `We couldn't load ${pluralLabel.toLowerCase()} right now. Check your connection and try again.`;
}

export default function ResourcePage({ config, createOnly = false }) {
  const { user, invalid } = useOutletContext();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(!createOnly);
  const [loadError, setLoadError] = useState(null);
  const [reload, setReload] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [filterTerm, setFilterTerm] = useState("");
  const [formTerm, setFormTerm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    if (!user || createOnly) return undefined;
    const controller = new AbortController();
    config
      .list(sessionStorage.getItem("authToken"), controller.signal, filterTerm, page)
      .then(({ records: items, pagination: metadata }) => {
        setRecords(items);
        setPagination(metadata);
        setLoadError(null);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setLoadError(requestError);
          toast.error(friendlyLoadError(requestError, config.plural));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [config, user, reload, createOnly, filterTerm, page]);

  function resetForm() {
    setEditing(null);
    setName("");
    setDetail("");
    setFormTerm("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedDetail = detail.trim();
    setError("");
    if (!trimmedName || !trimmedDetail || (config.termField && !formTerm)) {
      const message = config.termField && !formTerm
        ? "Select a term."
        : `Enter a name and ${config.detailLabel.toLowerCase()}.`;
      setError(message);
      toast.error(message);
      return;
    }

    setBusy(true);
    try {
      const token = sessionStorage.getItem("authToken");
      if (editing) {
        if (config.termField) {
          await config.update(token, editing, trimmedName, trimmedDetail, formTerm);
        } else {
          await config.update(token, editing, trimmedName, trimmedDetail);
        }
      } else if (config.termField) {
        await config.create(token, trimmedName, trimmedDetail, formTerm);
      } else {
        await config.create(token, trimmedName, trimmedDetail);
      }
      setLoading(true);
      setReload((value) => value + 1);
      toast.success(`${config.label} ${editing ? "updated" : "created"} successfully.`);
      resetForm();
    } catch (requestError) {
      const message = requestError instanceof HttpError && requestError.status === 404
          ? editing
            ? `The requested ${config.label.toLowerCase()} could not be found. Refresh the page and try again.`
            : `The ${config.label.toLowerCase()} creation service could not be found. Check the backend configuration or contact an administrator.`
          : requestError.message;
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(record) {
    if (
      !window.confirm(
        `Delete ${record.name}? This may also delete related records and cannot be undone.`,
      )
    )
      return;
    setError("");
    setBusy(true);
    try {
      await config.remove(sessionStorage.getItem("authToken"), record.id);
      setLoading(true);
      setReload((value) => value + 1);
      if (editing?.id === record.id) resetForm();
      toast.success(`${config.label} deleted successfully.`);
    } catch (requestError) {
      const message = requestError instanceof HttpError && requestError.status === 404
          ? `The requested ${config.label.toLowerCase()} could not be found. Refresh the page and try again.`
          : requestError.message;
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl text-slate-900">
        <h1 className="text-xl font-bold sm:text-2xl">{config.plural}</h1>
        <p
          className="mt-4 text-sm text-slate-600"
          role={invalid ? "alert" : undefined}
        >
          {invalid
            ? "Your saved session is invalid. Sign in again."
            : `Sign in to view ${config.plural.toLowerCase()}.`}
        </p>
        <Link
          to="/login"
          className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (createOnly && user.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl text-slate-900">
        <h1 className="text-xl font-bold sm:text-2xl">
          Create {config.label.toLowerCase()}
        </h1>
        <p role="alert" className="mt-4 text-sm text-slate-600">
          Only admins can create {config.plural.toLowerCase()}.
        </p>
        <Link
          to={config.path}
          className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          View {config.plural.toLowerCase()}
        </Link>
      </div>
    );
  }

  if (loadError && !(loadError instanceof HttpError && loadError.status === 404)) {
    return (
      <PageError
        error={loadError}
        title={`${config.plural} are unavailable`}
        description={friendlyLoadError(loadError, config.plural)}
        onRetry={() => {
          setLoading(true);
          setLoadError(null);
          setReload((value) => value + 1);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl text-slate-900">
      <h1 className="text-xl font-bold sm:text-2xl">
        {createOnly ? `Create ${config.label.toLowerCase()}` : config.plural}
      </h1>
      {config.termFilter && !createOnly && (
        <label className="mt-4 block text-sm font-medium text-slate-700">
          Term
          <select
            value={filterTerm}
            onChange={(event) => {
              setFilterTerm(event.target.value);
              setPage(1);
              setLoading(true);
              setError("");
              resetForm();
            }}
            className={inputClass}
          >
            <option value="">All terms</option>
            {terms.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      )}
      {user.role === "admin" && !createOnly && config.assignmentPath && (
        <Link
          to={config.assignmentPath}
          className="mt-4 inline-block rounded-lg border border-indigo-300 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
        >
          Assign subjects to classes
        </Link>
      )}
      {loading ? (
        <p className="mt-4 text-sm text-slate-600">
          Loading {config.plural.toLowerCase()}...
        </p>
      ) : loadError ? (
        loadError instanceof HttpError && loadError.status === 404 ? (
          <div className="mt-6 ">
            <NotFoundState
              isError
              title={`${config.label} service not found`}
              description={`The ${config.plural.toLowerCase()} service is unavailable. Check the backend configuration or contact an administrator.`}
            >
              {user.role === "admin" && (
                <Link
                  to={`${config.path}/new`}
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  Create {config.label.toLowerCase()}
                </Link>
              )}
            </NotFoundState>
          </div>
        ) : null
      ) : (
        <>
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}
          {user.role === "admin" && config.separateCreation && !createOnly && records.length > 0 && (
            <Link
              to={`${config.path}/new`}
              className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create {config.label.toLowerCase()}
            </Link>
          )}
          {user.role === "admin" && (!config.separateCreation || createOnly || editing) && (
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold">
                {editing ? "Edit" : "Create"} {config.label.toLowerCase()}
              </h2>
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <label className="block text-sm font-medium text-slate-700">
                  {config.label} name
                  <input
                    className={inputClass}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={config.nameMaxLength}
                    required
                  />
                </label>
                {config.termField && (
                  <label className="block text-sm font-medium text-slate-700">
                    Term
                    <select
                      className={inputClass}
                      value={formTerm}
                      onChange={(event) => setFormTerm(event.target.value)}
                      required
                      disabled={busy}
                    >
                      <option value="">Select a term</option>
                      {terms.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="block text-sm font-medium text-slate-700">
                  {config.detailLabel}
                  <input
                    className={inputClass}
                    value={detail}
                    onChange={(event) => setDetail(event.target.value)}
                    placeholder={config.detailPlaceholder}
                    maxLength={config.detailMaxLength}
                    required
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className={`${buttonClass} bg-indigo-600 text-white hover:bg-indigo-700`}
                  >
                    {busy
                      ? "Saving..."
                      : editing
                        ? "Save changes"
                        : `Create ${config.label.toLowerCase()}`}
                  </button>
                  {editing && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={resetForm}
                      className={`${buttonClass} border border-slate-300 text-slate-700 hover:bg-slate-50`}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}
          {createOnly ? (
            <Link
              to={config.path}
              className="mt-4 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View {config.plural.toLowerCase()}
            </Link>
          ) : records.length === 0 ? (
            <section className="mt-6">
              <NotFoundState
                title={`No ${config.plural.toLowerCase()} found`}
                description={
                  filterTerm
                    ? "No subjects are assigned for this term."
                    : user.role === "admin"
                    ? config.separateCreation
                      ? `Create a ${config.label.toLowerCase()} to get started.`
                      : `Create a ${config.label.toLowerCase()} using the form above to get started.`
                    : `There are no ${config.plural.toLowerCase()} to display yet.`
                }
              >
                {user.role === "admin" && (
                  <Link
                    to={filterTerm && config.assignmentPath ? config.assignmentPath : `${config.path}/new`}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    {filterTerm && config.assignmentPath ? "Assign subjects to classes" : `Create ${config.label.toLowerCase()}`}
                  </Link>
                )}
              </NotFoundState>
            </section>
          ) : (
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold">{config.plural}</h2>
              <ul className="mt-3 divide-y divide-slate-200">
                {records.map((record) => (
                  <li
                    key={record.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="break-words font-medium">{record.name}</p>
                      {config.termField && record.term && (
                        <p className="text-sm capitalize text-slate-600">
                          Term: {terms.find(({ value }) => value === record.term)?.label || record.term}
                        </p>
                      )}
                      <p className="break-words text-sm text-slate-600">
                        {config.detailLabel}: {record[config.detailKey]}
                      </p>
                    </div>
                    {user.role === "admin" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEditing(record);
                            setName(record.name);
                            setDetail(record[config.detailKey]);
                            setFormTerm(record.term || "");
                            setError("");
                          }}
                          className={`${buttonClass} border border-slate-300 text-slate-700 hover:bg-slate-50`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(record)}
                          className={`${buttonClass} border border-red-200 text-red-700 hover:bg-red-50`}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!createOnly && (
            <Pagination
              pagination={pagination}
              disabled={loading}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                setLoading(true);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
