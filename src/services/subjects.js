import {
  fetchAllPages,
  pagedRecordsFrom,
  recordFrom,
  request,
  withPagination,
} from "./request.js";

const terms = ["first", "second", "third"];
const isTerm = (term) => terms.includes(term);

const isSubject = (value) =>
  value && Number.isSafeInteger(value.id) && value.id > 0 &&
  typeof value.name === "string" && typeof value.code === "string" &&
  (value.term === undefined || isTerm(value.term));

export async function getSubjects(token, signal, term, page = 1, limit = 20) {
  const termQuery = term ? `?term=${encodeURIComponent(term)}` : "";
  const path = withPagination(`/subjects${termQuery}`, page, limit);
  return pagedRecordsFrom(
    await request(path, { token, signal }),
    "subjects",
    isSubject,
  );
}

export async function getAllSubjects(token, signal, term) {
  return fetchAllPages((page) => getSubjects(token, signal, term, page));
}

export async function createSubject(token, name, code, term) {
  if (!isTerm(term)) throw new Error("Select a valid subject term.");
  const subject = recordFrom(await request("/subjects", {
    token,
    method: "POST",
    body: { name, code, term },
  }), "subject", isSubject);
  if (subject.term !== term) {
    throw new Error("The server did not save the selected subject term.");
  }
  return subject;
}

export async function updateSubject(token, record, name, code, term) {
  if (!isTerm(term)) throw new Error("Select a valid subject term.");
  const subject = recordFrom(await request(`/subjects/${record.id}`, {
    token,
    method: "PUT",
    body: { name, code, term },
  }), "subject", isSubject);
  if (subject.term !== term) {
    throw new Error("The server did not save the selected subject term.");
  }
  return subject;
}

export async function deleteSubject(token, id) {
  await request(`/subjects/${id}`, { token, method: "DELETE" });
}
