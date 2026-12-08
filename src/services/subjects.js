import { recordFrom, recordsFrom, request } from "./request.js";

const isSubject = (value) =>
  value && Number.isSafeInteger(value.id) && value.id > 0 &&
  typeof value.name === "string" && typeof value.code === "string";

export async function getSubjects(token, signal, term) {
  const path = term ? `/subjects?term=${encodeURIComponent(term)}` : "/subjects";
  return recordsFrom(await request(path, { token, signal }), "subjects", isSubject);
}

export async function createSubject(token, name, code) {
  return recordFrom(await request("/subjects", {
    token,
    method: "POST",
    body: { name, code },
  }), "subject", isSubject);
}

export async function updateSubject(token, record, name, code) {
  return recordFrom(await request(`/subjects/${record.id}`, {
    token,
    method: "PUT",
    body: { name, code },
  }), "subject", isSubject);
}

export async function deleteSubject(token, id) {
  await request(`/subjects/${id}`, { token, method: "DELETE" });
}
