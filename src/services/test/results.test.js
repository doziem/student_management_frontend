import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import {
  deleteResult,
  getResultOptions,
  getResults,
  saveResult,
} from "../results.js";
import { apiUrl } from "../request.js";

const pagination = { page: 1, limit: 20, total: 1, totalPages: 1 };

test("loads scoped results with the session token", async (t) => {
  const result = {
    id: 1,
    enrollment_id: 1,
    subject_id: 2,
    subject_name: "Math",
    class_name: "JSS 1",
    academic_year: "2026/2027",
    student_first_name: "Student",
    student_last_name: "One",
    term: "first",
    subject_code: "MTH",
    assignment_score: 18,
    test_score: 17,
    exam_score: 50,
    total_score: 85,
    grade: "A",
    remarks: null,
  };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(JSON.stringify({ results: [result], pagination })),
  );
  t.after(() => fetchMock.mock.restore());
  assert.deepEqual((await getResults("token")).records, [result]);
  assert.equal(fetchMock.mock.calls[0].arguments[0], apiUrl("/results?page=1&limit=20"));
  assert.equal(
    fetchMock.mock.calls[0].arguments[1].headers.Authorization,
    "Bearer token",
  );
});

test("loads scoped result options and sends teacher result changes", async (t) => {
  const option = {
    enrollment_id: 1, class_id: 2, class_name: "A", academic_year: "2025/2026",
    subject_id: 3, subject_name: "Math", subject_code: "MTH", term: "first",
    student_first_name: "Student", student_last_name: "One", admission_no: "S1",
  };
  const result = {
    id: 5, enrollment_id: 1, subject_id: 3, subject_name: "Math", class_name: "A",
    academic_year: "2025/2026", student_first_name: "Student", student_last_name: "One",
    term: "first", subject_code: "MTH", assignment_score: 18, test_score: 17,
    exam_score: 50, total_score: 85, grade: "A", remarks: null,
  };
  const fetchMock = mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ options: [option], pagination })));
  t.after(() => fetchMock.mock.restore());
  assert.deepEqual((await getResultOptions("token")).records, [option]);
  assert.equal(fetchMock.mock.calls[0].arguments[0], apiUrl("/results/options?page=1&limit=20"));
  fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify({ result }), { status: 201 }));
  const body = { enrollment_id: 1, subject_id: 3, term: "first", assignment_score: 18, test_score: 17, exam_score: 50, remarks: null };
  assert.deepEqual(await saveResult("token", body), result);
  assert.equal(fetchMock.mock.calls[1].arguments[1].method, "POST");
  assert.deepEqual(JSON.parse(fetchMock.mock.calls[1].arguments[1].body), body);
  await saveResult("token", body, 5);
  assert.equal(fetchMock.mock.calls[2].arguments[0], apiUrl("/results/5"));
  assert.equal(fetchMock.mock.calls[2].arguments[1].method, "PUT");
  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 204 }));
  await deleteResult("token", 5);
  assert.equal(fetchMock.mock.calls[3].arguments[1].method, "DELETE");
  fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify({ message: "Not permitted" }), { status: 403 }));
  await assert.rejects(deleteResult("token", 5), /Not permitted/);
});

test("reports invalid or unauthorized results responses", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(JSON.stringify({
      results: [{ id: 1 }],
      pagination,
    })),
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

test("saves one hosted-backend result record", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async (_url, options) => {
      const body = JSON.parse(options.body);
      return new Response(JSON.stringify({
        result: {
          id: 10,
          enrollment_id: body.enrollment_id,
          subject_id: body.subject_id,
          subject_name: "Math",
          class_name: "JSS 1",
          academic_year: "2026/2027",
          student_first_name: "Student",
          student_last_name: "One",
          term: body.term,
          subject_code: "MTH",
          assignment_score: body.assignment_score,
          test_score: body.test_score,
          exam_score: body.exam_score,
          total_score: 85,
          grade: "A",
          remarks: body.remarks,
        },
      }), { status: 201 });
    },
  );
  t.after(() => fetchMock.mock.restore());

  const record = await saveResult("token", {
    enrollment_id: 1,
    subject_id: 2,
    term: "first",
    test_score: 17,
    assignment_score: 18,
    exam_score: 50,
    remarks: "Good work",
  });

  assert.equal(record.id, 10);
  assert.deepEqual(JSON.parse(fetchMock.mock.calls[0].arguments[1].body), {
    enrollment_id: 1,
    subject_id: 2,
    term: "first",
    test_score: 17,
    assignment_score: 18,
    exam_score: 50,
    remarks: "Good work",
  });
});
