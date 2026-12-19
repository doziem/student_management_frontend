# React + Vite

## Authentication

Run `npm run dev`. Authentication and API requests use `http://localhost:3000`
by default. Set `BACKEND_URL` in an ignored `.env.local` file or in the
deployment environment to use another backend, then restart Vite or rebuild the
app. Set it in the deployment environment when deploying the frontend.
Vite embeds this value in the client bundle, so it is visible to browser users
and must not contain secrets. The backend must allow the frontend's origin via
CORS, including preflight requests and the `Authorization` and `Content-Type`
headers.
Vercel deployments use the root `vercel.json` rewrite so React Router routes
such as `/subject` load correctly when opened directly or refreshed.

Students and teachers can register at `/register` and sign in at `/login`.
Registration does not sign the user in automatically. The login token and user
are kept in session storage until sign-out or the browser tab is closed. Existing
dashboard routes remain accessible without signing in; the backend enforces
authorization on its protected endpoints.
Authentication, management actions and API failures show toast notifications.

After sign-in, the dashboard displays a student, teacher, or admin view based
on the role returned by the backend. Admins can view all classes, subjects and
results; students see their enrolled classes, their subjects and their own
results, including past enrollments. Teachers see their assigned classes and
subjects, and results for subjects they teach. The backend must be updated and
deployed with this frontend to enforce these restrictions.
Admins can create, edit and delete classes and subjects on their respective pages.
Subject creation and editing require a term, which the backend must persist and return.
The `/offerings` page lists every class and its subjects by term without a
role restriction. Sign-in is required to load the class data.
Admins can also open the creation pages directly at `/class/new` and
`/subject/new`. Creation requires the corresponding backend endpoint to be
available. Admins can assign a subject and an active teacher to a class at
`/subject/assign` for a selected term; assigning it again replaces its teacher
only for that class and term. The Subjects page can filter assignments by term.
Existing assignments are preserved in all three terms by the backend migration.
Admins can manage student class and individual term-specific subject enrollments
on the Enrollment page. A student can have one active class per academic year;
subjects must be assigned to that class and term before enrollment. Students see
only their own enrolled subjects and results, including historical records.
Existing subject access is preserved by the enrollment migration.
Admins and teachers can create test, exam and assignment records for every
student enrolled in a selected class and term. General result records remain
individual and require a particular student and subject. Teachers
can only choose students enrolled in subjects assigned to them for the selected
class and term; admins can choose from all eligible student enrollments.
The Results page links to `/result/new` for a general result,
`/result/new?type=test` for a test, `/result/new?type=exam` for an exam, and
`/assignment/new` for an assignment result.
Students can view their own results, and admins can view all results.
Open the frontend's `/result` page rather than the backend's `/results` API
directly. If result requests report an authentication problem, sign in again
through the frontend; the backend needs the frontend's bearer token.
Apply backend migrations before deploying the updated backend and frontend.
Deleting a class or subject may also delete related records. Role-based
presentation in the frontend is not an authorization mechanism; protected
operations must be enforced by the backend.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
