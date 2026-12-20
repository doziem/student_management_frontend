# Student Management Frontend

React/Vite frontend for a role-based student management system. It provides
authentication, class and subject management, class-subject assignments,
student enrollments, class offerings, and result recording.

The frontend communicates with the backend through the `/api` proxy. Browser
requests therefore use paths such as `/api/classes`, while Vite and Vercel
forward them to the configured backend server.

## Contents

- [Architecture](#architecture)
- [Running the project](#running-the-project)
- [Authentication and sessions](#authentication-and-sessions)
- [Frontend routes](#frontend-routes)
- [Role and access behavior](#role-and-access-behavior)
- [API endpoint reference](#api-endpoint-reference)
- [Data contracts](#data-contracts)
- [Core workflows](#core-workflows)
- [Error handling](#error-handling)
- [Deployment](#deployment)
- [Testing and validation](#testing-and-validation)

## Architecture

The application is organized around a shared layout and small service modules:

```text
src/
  App.jsx                  React Router route definitions
  auth/session.js          Session parsing and role validation
  component/
    Layout.jsx             Navigation, search, account menu, responsive sidebar
    ResourcePage.jsx       Shared class/subject CRUD UI
    ResultForm.jsx         Individual and class-wide result form
    ResultCreatePage.jsx   Result creation orchestration
    PageError.jsx          Page-level error presentation
  pages/                   Route-level screens
  services/
    request.js             Shared fetch wrapper, bearer token, response validation
    classes.js             Class endpoints
    subjects.js            Subject endpoints
    assignments.js         Teacher and class-subject assignment endpoints
    enrollments.js         Student, enrollment, and subject-enrollment endpoints
    results.js             Result and result-option endpoints
  services/test/           Node service tests
```

The shared request helper:

- Prefixes backend paths with `/api`.
- Adds `Authorization: Bearer <token>` to protected requests.
- Sends JSON request bodies for POST/PUT operations.
- Parses JSON responses.
- Converts non-success responses to `HttpError`.
- Converts `{ success: false, message: "Token expired" }` to a 401
  `HttpError`.
- Validates list and record response shapes in service modules.

## Running the project

Requirements:

- Node.js and npm
- A backend compatible with the endpoint contracts below

Install and start the development server:

```bash
npm install
npm run dev
```

The Vite development proxy forwards `/api/*` to:

```text
https://student-management-backend-1-j0e9.onrender.com
```

The proxy removes the `/api` prefix before forwarding. For example:

```text
/api/classes -> https://student-management-backend-1-j0e9.onrender.com/classes
```

Available scripts:

```bash
npm run dev      # Start Vite development server
npm run build    # Create production build in dist/
npm run lint     # Run ESLint
npm run preview  # Preview the production build
```

The backend URL is currently fixed in `vite.config.js` and `vercel.json`.
Changing the backend requires updating both deployment configurations.

## Authentication and sessions

### Registration

`POST /api/auth/register` creates a student or teacher account. The frontend
does not ask for admission number or staff number; the backend generates those
server-side.

The registration form sends:

```json
{
  "role": "student",
  "first_name": "Ada",
  "last_name": "Lovelace",
  "email": "ada@example.com",
  "password": "minimum-eight-characters",
  "gender": "female",
  "date_of_birth": "2008-01-01",
  "guardian_name": "Guardian",
  "guardian_phone": "123456789",
  "address": "Address"
}
```

Teacher registration sends `role`, names, email, password, optional `phone`,
and optional `qualification`.

Registration does not sign the user in. The frontend redirects to `/login`
after successful account creation.

### Sign-in

`POST /api/auth/login` accepts email and password:

```json
{
  "email": "ada@example.com",
  "password": "minimum-eight-characters"
}
```

A valid response must contain:

```json
{
  "token": "<bearer-token>",
  "user": {
    "email": "ada@example.com",
    "role": "student"
  }
}
```

`role` must be `admin`, `teacher`, or `student`. The token and user are stored
in `sessionStorage`, so they last until the browser tab closes or the user
signs out.

### Token expiry

The request helper recognizes this backend response:

```json
{
  "success": false,
  "message": "Token expired"
}
```

It converts that response to an HTTP 401 `HttpError`. The Offerings page clears
stored authentication data and redirects to `/login`. Other protected pages
show the standard session-required error or sign-in prompt.

## Frontend routes

| Route | Screen | Access |
|---|---|---|
| `/login` | Sign-in form | Everyone |
| `/register` | Student/teacher registration | Everyone |
| `/` | Role-based dashboard | Signed-in admin, teacher, or student |
| `/offerings` | Class and subject table by term | Role-neutral; sign-in required to load data |
| `/class` | Class list, create/edit/delete | Admin management; other roles view |
| `/class/new` | Class creation | Admin only |
| `/subject` | Subject list and term filter | Admin management; other roles view |
| `/subject/new` | Subject creation | Admin only |
| `/subject/assign` | Assign subjects and teachers to classes | Admin only |
| `/enrollment` | Class and subject enrollment | Admin and student |
| `/result` | Result list and management | Admin, teacher, and student |
| `/result/new` | General individual result | Admin and teacher |
| `/result/new?type=test` | Class-wide test | Admin and teacher |
| `/result/new?type=exam` | Class-wide exam | Admin and teacher |
| `/assignment/new` | Class-wide assignment | Admin and teacher |
| `/profile` | Session profile details | Signed-in user |
| `/settings` | Account, workspace preference, and session settings | Signed-in user |

The responsive layout:

- Uses a collapsible desktop sidebar.
- Uses a hamburger-driven drawer on mobile.
- Places Settings at the bottom of the sidebar.
- Stores workspace density and reduced-motion preferences per account in
  browser local storage.
- Provides role-aware navigation search.
- Keeps the account menu, search dropdown, and navigation above page content
  with explicit z-index layers.

## Role and access behavior

Frontend role presentation is not authorization. The backend must enforce every
protected operation.

### Admin

- Create, edit, and delete classes.
- Create, edit, and delete subjects.
- Assign subjects and teachers to classes.
- Manage student class enrollments.
- Manage term-specific subject enrollments.
- Create and edit results.
- View all results.

### Teacher

- View classes and subjects.
- View assigned class/subject relationships.
- Create individual results and class-wide tests, exams, and assignments.
- General result options are scoped to subjects assigned to the teacher.
- Class-wide test/exam/assignment creation applies to all students enrolled
  in the selected class and term.

### Student

- View the offerings table.
- View class and subject information.
- Enroll in a class and in subjects assigned to that class and term.
- View personal results and historical records.

### Role-neutral Offerings

The Offerings route has no role restriction. It is visible in navigation to
everyone. The page still requires a valid session because the class and
class-subject endpoints use bearer authentication.

## API endpoint reference

All endpoints below are relative to `/api`. Protected endpoints require:

```http
Authorization: Bearer <token>
```

### Collection pagination

Every collection endpoint supports:

```text
page=1
limit=20
```

The hosted backend accepts positive integer `page` and `limit` values. `limit`
cannot exceed 100. The frontend uses a default page size of 20.

Paginated responses contain the existing resource key plus `pagination`:

```json
{
  "classes": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "totalPages": 3
  }
}
```

The frontend validates pagination metadata before rendering a list. Primary
list pages show Previous/Next controls. Dropdown-driven workflows load every
page in sequence so existing selections remain complete.

Collection endpoints include:

- `GET /classes`
- `GET /subjects`
- `GET /teachers`
- `GET /students`
- `GET /students/:studentId/enrollments`
- `GET /students/:studentId/enrollments/:enrollmentId/subjects`
- `GET /students/:studentId/enrollments/:enrollmentId/available-subjects`
- `GET /classes/:classId/subjects`
- `GET /results`
- `GET /results/options`

### Authentication

#### `POST /auth/register`

Creates a student or teacher account.

Request body:

```json
{
  "role": "student|teacher",
  "first_name": "string",
  "last_name": "string",
  "email": "string",
  "password": "string"
}
```

Student-only optional fields:

```json
{
  "gender": "male|female|others",
  "date_of_birth": "YYYY-MM-DD",
  "guardian_name": "string",
  "guardian_phone": "string",
  "address": "string"
}
```

Teacher-only optional fields:

```json
{
  "phone": "string",
  "qualification": "string"
}
```

Success: backend-defined account response. The frontend redirects to login.

#### `POST /auth/login`

Authenticates a user.

Request body:

```json
{
  "email": "string",
  "password": "string"
}
```

Expected response:

```json
{
  "token": "string",
  "user": {
    "email": "string",
    "role": "admin|teacher|student"
  }
}
```

The frontend rejects missing/invalid token or unsupported user role.

### Classes

#### `GET /classes?page=1&limit=20`

Loads classes. The response must contain a `classes` array:

```json
{
  "classes": [
    {
      "id": 1,
      "name": "JSS 1A",
      "academic_year": "2026/2027",
      "form_teacher_id": null
    }
  ]
}
```

The frontend validates:

- Positive integer `id`.
- String `name`.
- String `academic_year`.
- `form_teacher_id` is either `null` or a positive integer.

Used by class management, enrollment, offerings, and result-option workflows.

#### `POST /classes`

Creates a class.

Request body:

```json
{
  "name": "JSS 1A",
  "academic_year": "2026/2027"
}
```

Expected response:

```json
{
  "class": {
    "id": 1,
    "name": "JSS 1A",
    "academic_year": "2026/2027",
    "form_teacher_id": null
  }
}
```

#### `PUT /classes/:id`

Updates a class.

Request body:

```json
{
  "name": "JSS 1A",
  "academic_year": "2026/2027",
  "form_teacher_id": null
}
```

The frontend preserves the existing `form_teacher_id` when editing a class.

#### `DELETE /classes/:id`

Deletes a class. A 204 response is accepted. Deleting a class may also delete
related records, as documented by the UI confirmation.

### Subjects

Subjects are term-aware. The valid term values are `first`, `second`, and
`third`.

#### `GET /subjects?page=1&limit=20`

Loads all subjects.

Response:

```json
{
  "subjects": [
    {
      "id": 3,
      "name": "Mathematics",
      "code": "MTH",
      "term": "first"
    }
  ]
}
```

`term` may be omitted by older backend responses, but new subject operations
must return the selected term.

#### `GET /subjects?term=<term>&page=1&limit=20`

Loads subjects filtered by term. The frontend URL-encodes the term.

#### `POST /subjects`

Creates a subject.

Request body:

```json
{
  "name": "Mathematics",
  "code": "MTH",
  "term": "first"
}
```

The frontend rejects a response whose returned `term` differs from the
submitted term.

#### `PUT /subjects/:id`

Updates a subject using the same `{ name, code, term }` body shape.

#### `DELETE /subjects/:id`

Deletes a subject. A 204 response is accepted.

### Teachers and class-subject assignments

#### `GET /teachers?page=1&limit=20`

Loads active teachers.

Response:

```json
{
  "teachers": [
    {
      "id": 2,
      "first_name": "Ada",
      "last_name": "Lovelace",
      "staff_no": "T-0001"
    }
  ]
}
```

#### `GET /classes/:classId/subjects?page=1&limit=20`

Loads subjects assigned to a class.

Response:

```json
{
  "assignments": [
    {
      "subject_id": 3,
      "subject_name": "Mathematics",
      "subject_code": "MTH",
      "term": "first",
      "teacher_id": 2,
      "teacher_first_name": "Ada",
      "teacher_last_name": "Lovelace"
    }
  ]
}
```

An assignment may have no teacher:

```json
{
  "teacher_id": null,
  "teacher_first_name": null,
  "teacher_last_name": null
}
```

The assignment response is used by:

- `/subject/assign` to show current assignments.
- `/enrollment` to find subjects available to a class and term.
- `/offerings` to build the term table.
- `/result/new` result options, indirectly through the backend options endpoint.

#### `PUT /classes/:classId/subjects/:subjectId`

Assigns or replaces the teacher for a class-subject-term relationship.

Request body:

```json
{
  "teacher_id": 2,
  "term": "first"
}
```

The frontend allows `teacher_id` to be `null` when the backend supports
unassigned subjects. Assigning the same class, subject, and term again replaces
that term's teacher.

### Students and enrollments

#### `GET /students?page=1&limit=20`

Loads active students for admin enrollment management.

Response:

```json
{
  "students": [
    {
      "id": 10,
      "first_name": "Grace",
      "last_name": "Hopper",
      "admission_no": "S-0001"
    }
  ]
}
```

Admission numbers are server-generated. The frontend displays them but does
not request them during registration.

#### `GET /students/:studentId/enrollments?page=1&limit=20`

Loads a student's class enrollments.

Response:

```json
{
  "enrollments": [
    {
      "id": 20,
      "class_id": 1,
      "class_name": "JSS 1A",
      "academic_year": "2026/2027",
      "status": "active"
    }
  ]
}
```

Valid statuses are `active`, `completed`, and `withdrawn`.

#### `POST /students/:studentId/enrollments`

Enrolls a student in a class.

Request body:

```json
{
  "class_id": 1
}
```

Expected response:

```json
{
  "enrollment": {
    "id": 20
  }
}
```

The frontend expects one active class per academic year, but the backend must
enforce this rule.

#### `GET /students/:studentId/enrollments/:enrollmentId/subjects?page=1&limit=20`

Loads subjects enrolled by the student for a class enrollment.

Response:

```json
{
  "subjects": [
    {
      "subject_id": 3,
      "subject_name": "Mathematics",
      "subject_code": "MTH",
      "term": "first"
    }
  ]
}
```

#### `GET /students/:studentId/enrollments/:enrollmentId/available-subjects?page=1&limit=20`

Lists assigned class subjects that are not yet selected for the active
enrollment. The frontend loads all pages and filters the returned choices by
the selected term.

#### `POST /students/:studentId/enrollments/:enrollmentId/subjects`

Enrolls a student in a subject for a term.

Request body:

```json
{
  "subject_id": 3,
  "term": "first"
}
```

A subject must already be assigned to the student's class and term.

### Results

#### `GET /results?page=1&limit=20`

Loads results visible to the signed-in user.

The frontend validates a `results` array with records such as:

```json
{
  "id": 50,
  "enrollment_id": 20,
  "subject_id": 3,
  "subject_name": "Mathematics",
  "class_name": "JSS 1A",
  "academic_year": "2026/2027",
  "student_first_name": "Grace",
  "student_last_name": "Hopper",
  "term": "first",
  "exam_type": "exam",
  "score": 82,
  "max_score": 100,
  "remarks": null
}
```

Backend scoping should return:

- Student: only that student's results.
- Teacher: results for subjects/classes assigned to the teacher.
- Admin: all results.

#### `GET /results/options?page=1&limit=20`

Loads the eligible enrollment, class, subject, and student combinations used
by the result form.

Response:

```json
{
  "options": [
    {
      "enrollment_id": 20,
      "class_id": 1,
      "class_name": "JSS 1A",
      "academic_year": "2026/2027",
      "subject_id": 3,
      "subject_name": "Mathematics",
      "subject_code": "MTH",
      "term": "first",
      "student_first_name": "Grace",
      "student_last_name": "Hopper",
      "admission_no": "S-0001"
    }
  ]
}
```

The frontend validates all required identifiers and strings. A teacher receives
only options eligible for that teacher's assigned subjects.

#### `POST /results`

Creates a result record.

Individual result body:

```json
{
  "enrollment_id": 20,
  "subject_id": 3,
  "term": "first",
  "exam_type": "exam",
  "score": 82,
  "max_score": 100,
  "remarks": null
}
```

The frontend validates `exam_type` as `assignment`, `test`, or `exam`.

For class-wide test, exam, and assignment creation, the frontend sends one
POST request per student:

```json
{
  "enrollment_id": 20,
  "subject_id": 3,
  "term": "first",
  "exam_type": "test",
  "score": 82,
  "max_score": 100,
  "remarks": null
}
```

The frontend derives the student list from all students enrolled in the selected
class and term, then applies the same score and subject data to each one.

#### `PUT /results/:id`

Updates a result. The frontend sends the same result body shape as POST.

#### `DELETE /results/:id`

Deletes a result. A 204 response is accepted.

## Data contracts

### Terms

```text
first | second | third
```

Term values are validated in subject and result workflows.

### Roles

```text
admin | teacher | student
```

The session parser rejects unsupported roles.

### Class

```text
id: positive integer
name: string
academic_year: string
form_teacher_id: null | positive integer
```

### Subject

```text
id: positive integer
name: string
code: string
term: first | second | third (required for new writes)
```

### Enrollment

```text
id: positive integer
class_id: positive integer
class_name: string
academic_year: string
status: active | completed | withdrawn
```

### Result

```text
id: positive integer
enrollment_id: positive integer
subject_id: positive integer
subject_name: string
class_name: string
academic_year: string
student_first_name: string
student_last_name: string
term: string
exam_type: string
score: number
max_score: number
remarks: null | string
```

## Core workflows

### Create and manage a class

1. Admin opens `/class`.
2. `GET /classes` loads existing classes.
3. `/class/new` posts `POST /classes`.
4. Edit uses `PUT /classes/:id`.
5. Delete uses `DELETE /classes/:id`.

### Create and manage a subject

1. Admin opens `/subject`.
2. `GET /subjects` or `GET /subjects?term=<term>` loads subjects.
3. `/subject/new` posts `{ name, code, term }`.
4. Edit uses `PUT /subjects/:id`.
5. Delete uses `DELETE /subjects/:id`.

### Assign a subject to a class

1. Admin selects class, subject, active teacher, and term.
2. `GET /classes/:classId/subjects` loads current assignments.
3. `PUT /classes/:classId/subjects/:subjectId` writes
   `{ teacher_id, term }`.
4. Repeating the operation for the same class, subject, and term replaces its
   teacher assignment.

### Enroll a student in a class

1. Admin chooses a student, or a student uses their own ID.
2. `POST /students/:studentId/enrollments` writes `{ class_id }`.
3. The frontend reloads class enrollments.

### Enroll a student in a subject

1. Select a class enrollment.
2. `GET /classes/:classId/subjects` loads assigned subjects.
3. `GET /students/:studentId/enrollments/:enrollmentId/subjects` loads existing
   subject enrollments.
4. The frontend filters out already-enrolled subject-term pairs.
5. `POST /students/:studentId/enrollments/:enrollmentId/subjects` writes
   `{ subject_id, term }`.

### View class offerings

1. `/offerings` loads `GET /classes`.
2. For each class, it loads `GET /classes/:classId/subjects`.
3. Results are grouped into First term, Second term, and Third term columns.
4. A class with no subjects in a term displays "No subjects offered".

The page is role-neutral, but a valid session is required to call protected
class endpoints.

### Record an individual result

1. Admin or teacher opens `/result/new`.
2. `GET /results/options` loads eligible class-subject-student combinations.
3. Select class, term, subject, student, result type, score, maximum score,
   and remarks.
4. `POST /results` creates one result.

### Record a class-wide test, exam, or assignment

1. Admin or teacher opens one of:
   - `/result/new?type=test`
   - `/result/new?type=exam`
   - `/assignment/new`
2. Select class, term, subject, score, maximum score, and remarks.
3. The form derives every student enrolled in that class and term.
4. It sends one `POST /results` request per student.
5. The UI reports how many students received the record.

The form does not require a single student selection for these types.

### Edit or delete a result

1. The Results page loads `GET /results`.
2. Edit validates that the student remains eligible in `/results/options`.
3. Save uses `PUT /results/:id`.
4. Delete uses `DELETE /results/:id`.

## Error handling

The frontend handles errors at two levels:

- Service-level errors contain backend messages or HTTP status.
- Page-level errors show toast notifications and retry/sign-in UI.

Important behaviors:

- Missing bearer token: `"Your session has expired. Sign in again."`
- HTTP 401: session-required UI or login redirect.
- HTTP 404: service-not-found UI in resource pages.
- Invalid response shape: `"The server returned an invalid ... list."`
- Token-expired JSON: converted to 401 and redirected by Offerings.
- 204: accepted for DELETE operations and other no-content endpoints.
- AbortController: prevents state updates after route/unmount cancellation.

The backend remains the authority for authorization and business rules.

## Deployment

### Vite development proxy

`vite.config.js` proxies `/api` to the Render backend and removes `/api`.

### Vercel

`vercel.json` rewrites:

```text
/api/* -> https://student-management-backend-1-j0e9.onrender.com/*
/(*)   -> /
```

The catch-all route allows direct React Router URLs such as `/subject`,
`/offerings`, and `/result/new` to load after refresh.

### Backend requirements

The backend must:

- Allow CORS from the frontend origin.
- Accept `Authorization` and `Content-Type` headers.
- Enforce role authorization.
- Return the documented JSON keys.
- Return `success: false, message: "Token expired"` for expired tokens.
- Allow signed-in users to read class and class-subject data for Offerings.
- Generate admission and staff numbers server-side.
- Persist subject terms and assignment term relationships.

Never place secrets in `VITE_` or `BACKEND_URL` client environment variables;
these values are visible to browser users.

## Testing and validation

Service tests use Node's built-in test runner and mock `fetch`.

Run tests:

```bash
node --test src/services/test/*.test.js
node --test src/auth/session.test.js
```

Run lint and production build:

```bash
npm run lint
npm run build
```

The tests cover:

- Authentication URL construction.
- Class, subject, assignment, enrollment, and result request contracts.
- Required bearer headers.
- JSON body shapes.
- Invalid response rejection.
- HTTP error propagation.
- Expired-token mapping.
- Session role parsing.

## Security notes

- Frontend role checks improve presentation but do not protect backend data.
- Protected operations must be validated by backend middleware.
- Session data is stored in `sessionStorage`, not local storage.
- Sign-out removes token and user values from session storage.
- The frontend never generates admission or staff numbers.
- The frontend should not expose backend credentials or secrets.
