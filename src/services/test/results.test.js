import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import { getResults } from "../results.js";

test("loads scoped results with the session token", async (t) => {
  const result = {
    id: 1,
    subject_name: "Math",
    class_name: "JSS 1",
    academic_year: "2026/2027",
    student_first_name: "Student",
    student_last_name: "One",
    term: "first",
    exam_type: "exam",
    score: 80,
    max_score: 100,
    remarks: null,
  };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(JSON.stringify({ results: [result] })),
  );
  t.after(() => fetchMock.mock.restore());
  assert.deepEqual(await getResults("token"), [result]);
  assert.equal(fetchMock.mock.calls[0].arguments[0], "/results");
  assert.equal(
    fetchMock.mock.calls[0].arguments[1].headers.Authorization,
    "Bearer token",
  );
});

test("reports invalid or unauthorized results responses", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(JSON.stringify({ results: [{ id: 1 }] })),
  );
  t.after(() => fetchMock.mock.restore());
  await assert.rejects(getResults("token"), /invalid results list/);
  fetchMock.mock.mockImplementation(
    async () =>
      new Response(JSON.stringify({ message: "Authentication required" }), {
        status: 401,
      }),
  );
  await assert.rejects(getResults("token"), /Authentication required/);
});
