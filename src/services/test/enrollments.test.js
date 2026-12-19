import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import {
  enrollClass,
  enrollSubject,
  getAvailableSubjects,
  getEnrolledSubjects,
  getEnrollments,
  getStudents,
} from "../enrollments.js";
import { apiUrl } from "../request.js";

const pagination = { page: 1, limit: 20, total: 1, totalPages: 1 };

test("loads admin enrollment data and validates responses", async (t) => {
  const responses = [
    { students: [{ id: 1, admission_no: "S1", first_name: "A", last_name: "B" }], pagination },
    { enrollments: [{ id: 2, class_id: 3, class_name: "A", academic_year: "2025", status: "active" }], pagination },
    { subjects: [{ subject_id: 4, subject_name: "Math", subject_code: "M", term: "first" }], pagination },
    { subjects: [{ subject_id: 4, term: "invalid" }], pagination },
  ];
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response(JSON.stringify(responses.shift())));
  t.after(() => fetchMock.mock.restore());
  assert.equal((await getStudents("token")).records[0].id, 1);
  assert.equal((await getEnrollments("token", 1)).records[0].id, 2);
  assert.equal((await getEnrolledSubjects("token", 1, 2)).records[0].term, "first");
  assert.equal(fetchMock.mock.calls[2].arguments[0], apiUrl("/students/1/enrollments/2/subjects?page=1&limit=20"));
  await assert.rejects(getEnrolledSubjects("token", 1, 2), /invalid subjects list/);
});

test("posts class and term-specific subject enrollment and surfaces errors", async (t) => {
  const fetchMock = mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ enrollment: { id: 2 } }), { status: 201 }));
  t.after(() => fetchMock.mock.restore());
  assert.equal((await enrollClass("token", 1, 3)).id, 2);
  assert.deepEqual(JSON.parse(fetchMock.mock.calls[0].arguments[1].body), { class_id: 3 });
  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 204 }));
  await enrollSubject("token", 1, 2, 4, "second");
  const [url, options] = fetchMock.mock.calls[1].arguments;
  assert.equal(url, apiUrl("/students/1/enrollments/2/subjects"));
  assert.deepEqual(JSON.parse(options.body), { subject_id: 4, term: "second" });
  fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify({ message: "Already enrolled" }), { status: 409 }));
  await assert.rejects(enrollSubject("token", 1, 2, 4, "second"), /Already enrolled/);
});

test("loads paginated available subjects for an enrollment", async (t) => {
  const subject = {
    subject_id: 4,
    subject_name: "Math",
    subject_code: "M",
    term: "first",
  };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(JSON.stringify({
      subjects: [subject],
      pagination,
    })),
  );
  t.after(() => fetchMock.mock.restore());

  assert.deepEqual(
    (await getAvailableSubjects("token", 1, 2)).records,
    [subject],
  );
  assert.equal(
    fetchMock.mock.calls[0].arguments[0],
    apiUrl("/students/1/enrollments/2/available-subjects?page=1&limit=20"),
  );
});
