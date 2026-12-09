import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import { enrollClass, enrollSubject, getEnrolledSubjects, getEnrollments, getStudents } from "../enrollments.js";
import { apiUrl } from "../request.js";

test("loads admin enrollment data and validates responses", async (t) => {
  const responses = [
    { students: [{ id: 1, admission_no: "S1", first_name: "A", last_name: "B" }] },
    { enrollments: [{ id: 2, class_id: 3, class_name: "A", academic_year: "2025", status: "active" }] },
    { subjects: [{ subject_id: 4, subject_name: "Math", subject_code: "M", term: "first" }] },
    { subjects: [{ subject_id: 4, term: "invalid" }] },
  ];
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response(JSON.stringify(responses.shift())));
  t.after(() => fetchMock.mock.restore());
  assert.equal((await getStudents("token"))[0].id, 1);
  assert.equal((await getEnrollments("token", 1))[0].id, 2);
  assert.equal((await getEnrolledSubjects("token", 1, 2))[0].term, "first");
  assert.equal(fetchMock.mock.calls[2].arguments[0], apiUrl("/students/1/enrollments/2/subjects"));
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
