import { FiSearch } from "react-icons/fi";

export default function NotFoundState({
  title,
  description,
  children,
  isError = false,
}) {
  return (
    <div
      role={isError ? "alert" : "status"}
      className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-slate-900"
    >
      <FiSearch aria-hidden="true" className="mx-auto h-8 w-8 text-slate-400" />
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 text-center">
        {description}
      </p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
