import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import {
  assignSubject,
  getClassSubjects,
  getPublicClassSubjects,
  getTeachers,
} from "../assignments.js";
import { apiUrl } from "../request.js";

test("loads teachers and a class's existing subject assignments", async (t) => {
  const teacher = {
    id: 2,
    first_name: "Teacher",
    last_name: "One",
    staff_no: "T1",
  };
  const assignment = {
    subject_id: 3,
    subject_name: "Math",
    subject_code: "MTH",
    term: "first",
    teacher_id: null,
    teacher_first_name: null,
    teacher_last_name: null,
  };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async (url) =>
      new Response(
        JSON.stringify(
          url === apiUrl("/teachers")
            ? { teachers: [teacher] }
            : { assignments: [assignment] },
        ),
      ),
  );
  t.after(() => fetchMock.mock.restore());
  assert.deepEqual(await getTeachers("token"), [teacher]);
  assert.deepEqual(await getClassSubjects("token", 1), [assignment]);
  assert.equal(fetchMock.mock.calls[1].arguments[0], apiUrl("/classes/1/subjects"));
});

test("saves a class-subject-teacher assignment and surfaces failures", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 204 }),
  );
  t.after(() => fetchMock.mock.restore());
  await assignSubject("token", 1, 3, 2, "second");
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url, apiUrl("/classes/1/subjects/3"));
  assert.equal(options.method, "PUT");
  assert.equal(options.headers.Authorization, "Bearer token");
  assert.deepEqual(JSON.parse(options.body), { teacher_id: 2, term: "second" });
  fetchMock.mock.mockImplementation(
    async () =>
      new Response(JSON.stringify({ message: "Not permitted" }), {
        status: 403,
      }),
  );
  await assert.rejects(assignSubject("token", 1, 3, 2, "second"), /Not permitted/);
});

test("rejects malformed teacher and assignment lists", async (t) => {
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () => new Response(JSON.stringify({ teachers: [{ id: 1 }] })),
  );
  t.after(() => fetchMock.mock.restore());
  await assert.rejects(getTeachers("token"), /invalid teachers list/);
  fetchMock.mock.mockImplementation(
    async () =>
      new Response(JSON.stringify({ assignments: [{ subject_id: 1 }] })),
  );
  await assert.rejects(
    getClassSubjects("token", 1),
    /invalid assignments list/,
  );
});

test("loads public class subjects without an authorization header", async (t) => {
  const assignment = {
    subject_id: 3,
    subject_name: "Math",
    subject_code: "MTH",
    term: "first",
    teacher_id: null,
    teacher_first_name: null,
    teacher_last_name: null,
  };
  const fetchMock = mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(JSON.stringify({ assignments: [assignment] })),
  );
  t.after(() => fetchMock.mock.restore());

  assert.deepEqual(await getPublicClassSubjects(1), [assignment]);
  assert.equal(fetchMock.mock.calls[0].arguments[1].headers.Authorization, undefined);
});
