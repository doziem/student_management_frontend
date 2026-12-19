import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import {
  deleteClass,
  getAllClasses,
  getClasses,
  updateClass,
} from "../classes.js";
import {
  createSubject,
  deleteSubject,
  getSubjects,
  updateSubject,
} from "../subjects.js";
import { apiUrl, HttpError } from "../request.js";

const pagination = { page: 1, limit: 20, total: 1, totalPages: 1 };

test("loads classes and subjects with authentication", async (t) => {
  const classRecord = {
    id: 1,
    name: "JSS 1A",
    academic_year: "2026/2027",
    form_teacher_id: 7,
  };
  const subject = { id: 2, name: "Math", code: "MTH", term: "first" };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async (url) =>
      new Response(
        JSON.stringify(
          url === apiUrl("/classes?page=1&limit=20")
            ? { classes: [classRecord], pagination }
            : { subjects: [subject], pagination },
        ),
      ),
  );
  t.after(() => fetchMock.mock.restore());

  assert.deepEqual((await getClasses("token")).records, [classRecord]);
  assert.deepEqual((await getSubjects("token")).records, [subject]);
  assert.equal(
    fetchMock.mock.calls[0].arguments[1].headers.Authorization,
    "Bearer token",
  );
});

test("requests subjects for the selected term", async (t) => {
  const fetchMock = mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ subjects: [], pagination })),
  );
  t.after(() => fetchMock.mock.restore());
  assert.deepEqual((await getSubjects("token", undefined, "second")).records, []);
  assert.equal(
    fetchMock.mock.calls[0].arguments[0],
    apiUrl("/subjects?term=second&page=1&limit=20"),
  );
});

test("fetches every class page for dropdown workflows", async (t) => {
  const fetchMock = mock.method(globalThis, "fetch", async (url) => {
    const page = url.includes("page=2") ? 2 : 1;
    return new Response(JSON.stringify({
      classes: [{
        id: page,
        name: `Class ${page}`,
        academic_year: "2026/2027",
        form_teacher_id: null,
      }],
      pagination: {
        page,
        limit: 20,
        total: 2,
        totalPages: 2,
      },
    }));
  });

  t.after(() => fetchMock.mock.restore());

  assert.deepEqual(
    (await getAllClasses("token")).map((item) => item.id),
    [1, 2],
  );
  assert.equal(
    fetchMock.mock.calls[1].arguments[0],
    apiUrl("/classes?page=2&limit=20"),
  );
});

test("uses a numeric page when the shared resource page lists classes", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(JSON.stringify({
      classes: [],
      pagination: {
        page: 2,
        limit: 20,
        total: 0,
        totalPages: 0,
      },
    })),
  );
  t.after(() => fetchMock.mock.restore());

  await getClasses("token", undefined, 2);
  assert.equal(
    fetchMock.mock.calls[0].arguments[0],
    apiUrl("/classes?page=2&limit=20"),
  );
});

test("updates a class without removing its form teacher", async (t) => {
  const existing = {
    id: 1,
    name: "JSS 1A",
    academic_year: "2026/2027",
    form_teacher_id: 7,
  };
  const updated = { ...existing, name: "JSS 1B" };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(JSON.stringify({ class: updated })),
  );
  t.after(() => fetchMock.mock.restore());

  assert.deepEqual(
    await updateClass("token", existing, "JSS 1B", "2026/2027"),
    updated,
  );
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url, apiUrl("/classes/1"));
  assert.equal(options.method, "PUT");
  assert.deepEqual(JSON.parse(options.body), {
    name: "JSS 1B",
    academic_year: "2026/2027",
    form_teacher_id: 7,
  });
});

test("creates, updates and deletes subjects using the backend contract", async (t) => {
  const subject = { id: 2, name: "Math", code: "MTH", term: "first" };
  const fetchMock = mock.method(globalThis, "fetch", async (_url, options) =>
    options.method === "DELETE"
      ? new Response(null, { status: 204 })
      : new Response(JSON.stringify({ subject })),
  );
  t.after(() => fetchMock.mock.restore());

  assert.deepEqual(await createSubject("token", "Math", "MTH", "first"), subject);
  assert.deepEqual(
    await updateSubject("token", subject, "Math", "MTH", "first"),
    subject,
  );
  await deleteSubject("token", 2);
  await deleteClass("token", 1);
  const calls = fetchMock.mock.calls.map(({ arguments: args }) => [
    args[0],
    args[1].method,
  ]);
  assert.deepEqual(calls, [
    [apiUrl("/subjects"), "POST"],
    [apiUrl("/subjects/2"), "PUT"],
    [apiUrl("/subjects/2"), "DELETE"],
    [apiUrl("/classes/1"), "DELETE"],
  ]);
  assert.deepEqual(JSON.parse(fetchMock.mock.calls[1].arguments[1].body), {
    name: "Math",
    code: "MTH",
    term: "first",
  });
  assert.deepEqual(JSON.parse(fetchMock.mock.calls[0].arguments[1].body), {
    name: "Math",
    code: "MTH",
    term: "first",
  });
});

test("rejects subject responses that do not persist the selected term", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        JSON.stringify({ subject: { id: 2, name: "Math", code: "MTH" } }),
      ),
  );
  t.after(() => fetchMock.mock.restore());

  await assert.rejects(
    createSubject("token", "Math", "MTH", "first"),
    /did not save the selected subject term/,
  );
});

test("rejects invalid subject terms before making a request", async (t) => {
  const fetchMock = mock.method(globalThis, "fetch");
  t.after(() => fetchMock.mock.restore());

  await assert.rejects(
    createSubject("token", "Math", "MTH", "summer"),
    /Select a valid subject term/,
  );
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("rejects malformed lists and failed deletes", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        JSON.stringify({
          classes: [{ id: 1, name: "A", academic_year: "2026/2027" }],
          pagination,
        }),
      ),
  );
  t.after(() => fetchMock.mock.restore());
  await assert.rejects(getClasses("token"), /invalid classes list/);
  fetchMock.mock.mockImplementation(
    async () =>
      new Response(JSON.stringify({ message: "Not permitted" }), {
        status: 403,
      }),
  );
  await assert.rejects(deleteSubject("token", 2), /Not permitted/);
});

test("preserves HTTP 404 for JSON and HTML error responses", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(JSON.stringify({ message: "Not found" }), { status: 404 }),
  );
  t.after(() => fetchMock.mock.restore());
  const isNotFound = (error) =>
    error instanceof HttpError && error.status === 404;
  await assert.rejects(getClasses("token"), isNotFound);
  fetchMock.mock.mockImplementation(
    async () => new Response("<html>Not found</html>", { status: 404 }),
  );
  await assert.rejects(getSubjects("token"), isNotFound);
});

test("maps an expired token response to authentication failure", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        JSON.stringify({ success: false, message: "Token expired" }),
      ),
  );
  t.after(() => fetchMock.mock.restore());

  await assert.rejects(
    getClasses("token"),
    (error) =>
      error instanceof HttpError &&
      error.status === 401 &&
      error.message === "Token expired",
  );
});
