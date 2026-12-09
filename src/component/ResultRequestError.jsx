import { Link } from "react-router-dom";
import { HttpError } from "../services/request.js";

export default function ResultRequestError({ error }) {
  const authenticationRequired = error instanceof HttpError && error.status === 401;
  return (
    <div>
      <p role="alert" className="text-sm text-red-700">
        {authenticationRequired
          ? "Your session could not be authenticated. Sign in again, then return to Results. If this continues, check that you are using the frontend address."
          : error.message}
      </p>
      {authenticationRequired && (
        <Link to="/login" className="mt-2 inline-block text-sm font-semibold text-indigo-600">Sign in</Link>
      )}
    </div>
  );
}
