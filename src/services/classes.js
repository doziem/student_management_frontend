import { recordFrom, recordsFrom, request } from "./request.js";

const isClass = (value) =>
  value && Number.isSafeInteger(value.id) && value.id > 0 &&
  typeof value.name === "string" && typeof value.academic_year === "string" &&
  (value.form_teacher_id === null ||
    (Number.isSafeInteger(value.form_teacher_id) && value.form_teacher_id > 0));

export async function getClasses(token, signal) {
  return recordsFrom(await request("/classes", { token, signal }), "classes", isClass);
}

export async function getPublicClasses(signal) {
  return recordsFrom(
    await request("/classes", { signal, requireAuth: false }),
    "classes",
    isClass,
  );
}

export async function createClass(token, name, academicYear) {
  return recordFrom(await request("/classes", {
    token,
    method: "POST",
    body: { name, academic_year: academicYear },
  }), "class", isClass);
}

export async function updateClass(token, record, name, academicYear) {
  return recordFrom(await request(`/classes/${record.id}`, {
    token,
    method: "PUT",
    body: {
      name,
      academic_year: academicYear,
      form_teacher_id: record.form_teacher_id ?? null,
    },
  }), "class", isClass);
}

export async function deleteClass(token, id) {
  await request(`/classes/${id}`, { token, method: "DELETE" });
}
