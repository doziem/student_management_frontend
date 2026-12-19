import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import { createClass, getPublicClasses } from "../classes.js";
import { apiUrl } from "../request.js";

test("uses the frontend API proxy for authentication URLs", () => {
  assert.equal(apiUrl("/auth/login"), "/api/auth/login");
  assert.equal(apiUrl("/auth/register"), "/api/auth/register");
});

test("creates a class with the admin token and backend fields", async (t) => {
  const savedClass = {
    id: 1,
    name: "JSS 1A",
    academic_year: "2026/2027",
    form_teacher_id: null,
  };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(JSON.stringify({ class: savedClass }), { status: 201 }),
  );
  t.after(() => fetchMock.mock.restore());

  assert.deepEqual(
    await createClass("token", "JSS 1A", "2026/2027"),
    savedClass,
  );
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url, "/api/classes");
  assert.equal(options.method, "POST");
  assert.equal(options.headers.Authorization, "Bearer token");
  assert.deepEqual(JSON.parse(options.body), {
    name: "JSS 1A",
    academic_year: "2026/2027",
  });
});

test("surfaces backend errors and rejects malformed success responses", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(JSON.stringify({ message: "Class already exists" }), {
        status: 409,
      }),
  );
  t.after(() => fetchMock.mock.restore());

  await assert.rejects(
    createClass("token", "JSS 1A", "2026/2027"),
    /Class already exists/,
  );
  fetchMock.mock.mockImplementation(
    async () => new Response(JSON.stringify({ class: {} }), { status: 201 }),
  );
  await assert.rejects(
    createClass("token", "JSS 1A", "2026/2027"),
    /invalid class/,
  );
});

test("requires a token before sending a request", async () => {
  await assert.rejects(
    createClass(null, "JSS 1A", "2026/2027"),
    /Sign in again/,
  );
});

test("loads public classes without an authorization header", async (t) => {
  const publicClass = {
    id: 1,
    name: "JSS 1A",
    academic_year: "2026/2027",
    form_teacher_id: null,
  };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(JSON.stringify({ classes: [publicClass] })),
  );
  t.after(() => fetchMock.mock.restore());

  assert.deepEqual(await getPublicClasses(), [publicClass]);
  assert.equal(fetchMock.mock.calls[0].arguments[1].headers.Authorization, undefined);
});
