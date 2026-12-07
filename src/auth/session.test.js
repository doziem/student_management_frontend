import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isSupportedUser, parseSession } from "./session.js";

test("recognizes each supported role in a signed-in session", () => {
  for (const role of ["student", "teacher", "admin"]) {
    const user = { email: "person@example.test", role };
    assert.deepEqual(parseSession("token", JSON.stringify(user)), {
      user,
      hasToken: true,
      invalid: false,
    });
  }
});

test("does not display a role without a token or with invalid session data", () => {
  assert.deepEqual(parseSession(null, '{"role":"admin"}'), {
    user: null,
    hasToken: false,
    invalid: false,
  });
  for (const value of [null, "{", '{"email":"person@example.test","role":"other"}']) {
    assert.deepEqual(parseSession("token", value), {
      user: null,
      hasToken: true,
      invalid: true,
    });
  }
  assert.equal(isSupportedUser({ role: "student", email: "" }), false);
});
