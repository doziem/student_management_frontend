const roles = ["student", "teacher", "admin"];

export function isSupportedUser(user) {
  return (
    user !== null &&
    typeof user === "object" &&
    typeof user.email === "string" &&
    user.email.trim() !== "" &&
    roles.includes(user.role)
  );
}

export function parseSession(token, storedUser) {
  if (!token) return { user: null, hasToken: false, invalid: false };

  let user;
  try {
    user = JSON.parse(storedUser);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return { user: null, hasToken: true, invalid: true };
  }

  if (!isSupportedUser(user)) {
    return { user: null, hasToken: true, invalid: true };
  }
  return { user, hasToken: true, invalid: false };
}
