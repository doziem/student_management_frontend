import {
  fetchAllPages,
  pagedRecordsFrom,
  recordFrom,
  request,
  withPagination,
} from "./request.js";

const isResult = (value) =>
  value && Number.isSafeInteger(value.id) && value.id > 0 &&
  Number.isSafeInteger(value.enrollment_id) && value.enrollment_id > 0 &&
  Number.isSafeInteger(value.subject_id) && value.subject_id > 0 &&
  typeof value.subject_name === "string" &&
  typeof value.class_name === "string" &&
  typeof value.academic_year === "string" &&
  typeof value.student_first_name === "string" &&
  typeof value.student_last_name === "string" &&
  typeof value.term === "string" &&
  typeof value.subject_code === "string" &&
  typeof value.assignment_score === "number" &&
  typeof value.test_score === "number" &&
  typeof value.exam_score === "number" &&
  typeof value.total_score === "number" &&
  typeof value.grade === "string" &&
  (value.remarks === null || typeof value.remarks === "string");

const isOption = (value) =>
  value && ["enrollment_id", "class_id", "subject_id"].every((key) =>
    Number.isSafeInteger(value[key]) && value[key] > 0) &&
  ["class_name", "academic_year", "subject_name", "subject_code",
    "student_first_name", "student_last_name", "admission_no"].every((key) =>
    typeof value[key] === "string") &&
  ["first", "second", "third"].includes(value.term);

export function gradeFor(totalScore) {
  if (totalScore >= 70) return "A";
  if (totalScore >= 60) return "B";
  if (totalScore >= 50) return "C";
  if (totalScore >= 45) return "D";
  if (totalScore >= 40) return "E";
  return "F";
}

export async function getResults(token, signal, page = 1, limit = 20) {
  return pagedRecordsFrom(
    await request(withPagination("/results", page, limit), { token, signal }),
    "results",
    isResult,
  );
}

export async function getAllResults(token, signal) {
  return fetchAllPages((page) => getResults(token, signal, page));
}

export async function getResultOptions(token, signal, page = 1, limit = 20) {
  return pagedRecordsFrom(
    await request(
      withPagination("/results/options", page, limit),
      { token, signal },
    ),
    "options",
    isOption,
  );
}

export async function getAllResultOptions(token, signal) {
  return fetchAllPages((page) => getResultOptions(token, signal, page));
}

export async function saveResult(token, data, id) {
  return recordFrom(await request(id ? `/results/${id}` : "/results", {
    token, method: id ? "PUT" : "POST", body: data,
  }), "result", isResult);
}

export async function deleteResult(token, id) {
  await request(`/results/${id}`, { token, method: "DELETE" });
}
