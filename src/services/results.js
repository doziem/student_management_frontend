import { recordsFrom, request } from "./request.js";

const isResult = (value) =>
  value && Number.isSafeInteger(value.id) && value.id > 0 &&
  typeof value.subject_name === "string" &&
  typeof value.class_name === "string" &&
  typeof value.academic_year === "string" &&
  typeof value.student_first_name === "string" &&
  typeof value.student_last_name === "string" &&
  typeof value.term === "string" && typeof value.exam_type === "string" &&
  typeof value.score === "number" && typeof value.max_score === "number" &&
  (value.remarks === null || typeof value.remarks === "string");

export async function getResults(token, signal) {
  return recordsFrom(await request("/results", { token, signal }), "results", isResult);
}
