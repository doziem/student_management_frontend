const apiBaseUrl = "/api";

export function apiUrl(path) {
  return `${apiBaseUrl}${path}`;
}

export class HttpError extends Error {
  constructor(message, status, options) {
    super(message, options);
    this.name = "HttpError";
    this.status = status;
  }
}

export async function request(path, { token, method = "GET", body, signal }) {
  if (!token) throw new Error("Your session has expired. Sign in again.");

  const response = await fetch(apiUrl(path), {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    ...(body && { body: JSON.stringify(body) }),
    signal,
  });

  if (response.status === 204 && response.ok) return null;

  let result;
  try {
    result = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    if (!response.ok) {
      throw new HttpError(
        `Request failed (HTTP ${response.status}).`,
        response.status,
        { cause: error },
      );
    }
    throw new Error("The server returned an invalid response.", {
      cause: error,
    });
  }
  if (
    result?.success === false &&
    typeof result.message === "string" &&
    /token expired/i.test(result.message)
  ) {
    throw new HttpError(result.message, 401);
  }
  if (!response.ok) {
    throw new HttpError(
      result?.message || `Request failed (HTTP ${response.status}).`,
      response.status,
    );
  }
  return result;
}

export function recordFrom(result, key, isValid) {
  const record = result?.[key];
  if (!isValid(record))
    throw new Error(`The server returned an invalid ${key}.`);
  return record;
}

export function recordsFrom(result, key, isValid) {
  const records = result?.[key];
  if (!Array.isArray(records) || !records.every(isValid)) {
    throw new Error(`The server returned an invalid ${key} list.`);
  }
  return records;
}

export function pagedRecordsFrom(result, key, isValid) {
  const records = result?.[key];
  const pagination = result?.pagination;
  if (!Array.isArray(records) || !records.every(isValid)) {
    throw new Error(`The server returned an invalid ${key} list.`);
  }
  if (
    !pagination ||
    !Number.isSafeInteger(pagination.page) ||
    pagination.page < 1 ||
    !Number.isSafeInteger(pagination.limit) ||
    pagination.limit < 1 ||
    !Number.isSafeInteger(pagination.total) ||
    pagination.total < 0 ||
    !Number.isSafeInteger(pagination.totalPages) ||
    pagination.totalPages < 0
  ) {
    throw new Error("The server returned invalid pagination metadata.");
  }
  return { records, pagination };
}

export function withPagination(path, page, limit) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}page=${page}&limit=${limit}`;
}

export async function fetchAllPages(getPage) {
  const records = [];
  let page = 1;
  let totalPages;
  do {
    const result = await getPage(page);
    records.push(...result.records);
    totalPages = result.pagination.totalPages;
    page += 1;
  } while (page <= totalPages);
  return records;
}
