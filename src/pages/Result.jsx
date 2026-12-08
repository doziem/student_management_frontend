import { Link } from "react-router-dom";
import NotFoundState from "../component/NotFoundState.jsx";

const Result = () => (
  <div className="mx-auto max-w-3xl text-slate-900">
    <h1 className="text-xl font-bold sm:text-2xl">Result</h1>
    <div className="mt-6">
      <NotFoundState
        title="Results are not available yet"
        description="The results page is not connected to school data yet."
      >
        <Link to="/" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
          Return to dashboard
        </Link>
      </NotFoundState>
    </div>
  </div>
);

export default Result;
