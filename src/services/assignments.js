import { recordsFrom, request } from "./request.js";

const isTeacher = (value) =>
  value && Number.isSafeInteger(value.id) && value.id > 0 &&
  typeof value.first_name === "string" && typeof value.last_name === "string" &&
  typeof value.staff_no === "string";

const isAssignment = (value) =>
  value && Number.isSafeInteger(value.subject_id) && value.subject_id > 0 &&
  typeof value.subject_name === "string" && typeof value.subject_code === "string" &&
  ["first", "second", "third"].includes(value.term) &&
  ((value.teacher_id === null && value.teacher_first_name === null && value.teacher_last_name === null) ||
    (Number.isSafeInteger(value.teacher_id) && value.teacher_id > 0 &&
      typeof value.teacher_first_name === "string" && typeof value.teacher_last_name === "string"));

export async function getTeachers(token, signal) {
  return recordsFrom(await request("/teachers", { token, signal }), "teachers", isTeacher);
}

export async function getClassSubjects(token, classId, signal) {
  return recordsFrom(
    await request(`/classes/${classId}/subjects`, { token, signal }),
    "assignments",
    isAssignment,
  );
}

export async function getPublicClassSubjects(classId, signal) {
  return recordsFrom(
    await request(`/classes/${classId}/subjects`, {
      signal,
      requireAuth: false,
    }),
    "assignments",
    isAssignment,
  );
}

export async function assignSubject(token, classId, subjectId, teacherId, term) {
  await request(`/classes/${classId}/subjects/${subjectId}`, {
    token,
    method: "PUT",
    body: { teacher_id: teacherId, term },
  });
}
