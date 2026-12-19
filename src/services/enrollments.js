import {
  fetchAllPages,
  pagedRecordsFrom,
  recordFrom,
  request,
  withPagination,
} from "./request.js";

const isStudent = (value) =>
  value && Number.isSafeInteger(value.id) && value.id > 0 &&
  typeof value.first_name === "string" && typeof value.last_name === "string" &&
  typeof value.admission_no === "string";

const isEnrollment = (value) =>
  value && Number.isSafeInteger(value.id) && value.id > 0 &&
  Number.isSafeInteger(value.class_id) && value.class_id > 0 &&
  ["active", "completed", "withdrawn"].includes(value.status) &&
  typeof value.class_name === "string" && typeof value.academic_year === "string";

const isEnrolledSubject = (value) =>
  value && Number.isSafeInteger(value.subject_id) && value.subject_id > 0 &&
  ["first", "second", "third"].includes(value.term) &&
  typeof value.subject_name === "string" && typeof value.subject_code === "string";

export async function getStudents(token, signal, page = 1, limit = 20) {
  return pagedRecordsFrom(
    await request(withPagination("/students", page, limit), { token, signal }),
    "students",
    isStudent,
  );
}

export async function getAllStudents(token, signal) {
  return fetchAllPages((page) => getStudents(token, signal, page));
}

export async function getEnrollments(token, studentId, signal, page = 1, limit = 20) {
  return pagedRecordsFrom(
    await request(
      withPagination(`/students/${studentId}/enrollments`, page, limit),
      { token, signal },
    ),
    "enrollments",
    isEnrollment,
  );
}

export async function getAllEnrollments(token, studentId, signal) {
  return fetchAllPages((page) =>
    getEnrollments(token, studentId, signal, page));
}

export async function enrollClass(token, studentId, classId) {
  return recordFrom(await request(`/students/${studentId}/enrollments`, {
    token, method: "POST", body: { class_id: classId },
  }), "enrollment", (value) => value && Number.isSafeInteger(value.id) && value.id > 0);
}

export async function getEnrolledSubjects(token, studentId, enrollmentId, signal, page = 1, limit = 20) {
  return pagedRecordsFrom(
    await request(
      withPagination(
        `/students/${studentId}/enrollments/${enrollmentId}/subjects`,
        page,
        limit,
      ),
      { token, signal },
    ),
    "subjects", isEnrolledSubject,
  );
}

export async function getAllEnrolledSubjects(token, studentId, enrollmentId, signal) {
  return fetchAllPages((page) =>
    getEnrolledSubjects(token, studentId, enrollmentId, signal, page));
}

export async function getAvailableSubjects(token, studentId, enrollmentId, signal, page = 1, limit = 20) {
  return pagedRecordsFrom(
    await request(
      withPagination(
        `/students/${studentId}/enrollments/${enrollmentId}/available-subjects`,
        page,
        limit,
      ),
      { token, signal },
    ),
    "subjects",
    isEnrolledSubject,
  );
}

export async function getAllAvailableSubjects(token, studentId, enrollmentId, signal) {
  return fetchAllPages((page) =>
    getAvailableSubjects(token, studentId, enrollmentId, signal, page));
}

export async function enrollSubject(token, studentId, enrollmentId, subjectId, term) {
  await request(`/students/${studentId}/enrollments/${enrollmentId}/subjects`, {
    token, method: "POST", body: { subject_id: subjectId, term },
  });
}
