import { Navigate, useSearchParams } from "react-router-dom";
import ResultCreatePage from "../component/ResultCreatePage.jsx";

export default function CreateResult() {
  const [searchParams] = useSearchParams();
  if (searchParams.get("type") === "assignment") {
    return <Navigate to="/assignment/new" replace />;
  }
  const type = searchParams.get("type");
  return (
    <ResultCreatePage
      initialExamType={type === "test" || type === "exam" ? type : ""}
    />
  );
}
