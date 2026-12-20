import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import { getAllClasses } from "../services/classes.js";
import {
  enrollClass, enrollSubject, getAllAvailableSubjects,
  getAllEnrolledSubjects,
  getAllEnrollments, getAllStudents,
} from "../services/enrollments.js";

const selectClass = "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const buttonClass = "rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60";

function getStudentId(user) {
  const value = Number(user?.student_id ?? user?.id);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export default function Enrollment() {
  const { user, invalid } = useOutletContext();
  const isAdmin = user?.role === "admin";
  const isStudent = user?.role === "student";
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  const [studentId, setStudentId] = useState("");
  const [classId, setClassId] = useState("");
  const [enrollments, setEnrollments] = useState([]);
  const [enrollmentId, setEnrollmentId] = useState("");
  const [enrollmentLoading, setEnrollmentLoading] = useState(true);
  const [enrollmentError, setEnrollmentError] = useState("");
  const [enrollmentReload, setEnrollmentReload] = useState(0);
  const [studentEnrollments, setStudentEnrollments] = useState([]);
  const [studentEnrollmentsLoading, setStudentEnrollmentsLoading] = useState(true);
  const [studentEnrollmentsError, setStudentEnrollmentsError] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [subjectLoading, setSubjectLoading] = useState(false);
  const [subjectError, setSubjectError] = useState("");
  const [subjectReload, setSubjectReload] = useState(0);
  const [term, setTerm] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showClassEnrollmentForm, setShowClassEnrollmentForm] = useState(false);
  const currentStudentId = isAdmin ? Number(studentId) : getStudentId(user);

  const selectedEnrollment = enrollments.find((item) => item.id === Number(enrollmentId));

  useEffect(() => {
    if (!isAdmin && !isStudent) return undefined;
    const controller = new AbortController();
    const token = sessionStorage.getItem("authToken");
    const load = isAdmin
      ? Promise.all([getAllStudents(token, controller.signal), getAllClasses(token, controller.signal)])
        .then(([students, classes]) => ({ students, classes }))
      : getAllClasses(token, controller.signal).then((classes) => ({ students: [], classes }));
    load
      .then((items) => { setData(items); setLoadError(""); })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setLoadError(requestError.message);
          toast.error(requestError.message);
        }
      });
    return () => controller.abort();
  }, [isAdmin, isStudent, reload]);

  useEffect(() => {
    if ((!isAdmin && !isStudent) || !currentStudentId) return undefined;
    const controller = new AbortController();
    getAllEnrollments(sessionStorage.getItem("authToken"), currentStudentId, controller.signal)
      .then((items) => { setEnrollments(items); setEnrollmentError(""); })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setEnrollmentError(requestError.message);
          toast.error(requestError.message);
        }
      })
      .finally(() => { if (!controller.signal.aborted) setEnrollmentLoading(false); });
    return () => controller.abort();
  }, [isAdmin, isStudent, currentStudentId, enrollmentReload]);

  useEffect(() => {
    if (!isAdmin || !data?.students.length) return undefined;
    const controller = new AbortController();
    const token = sessionStorage.getItem("authToken");
    Promise.all(data.students.map(async (student) => ({
      student,
      enrollments: await getAllEnrollments(token, student.id, controller.signal),
    })))
      .then((items) => {
        setStudentEnrollments(items.filter((item) => item.enrollments.length));
        setStudentEnrollmentsError("");
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setStudentEnrollmentsError(requestError.message);
          toast.error(requestError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setStudentEnrollmentsLoading(false);
      });
    return () => controller.abort();
  }, [isAdmin, data, enrollmentReload]);

  useEffect(() => {
    if ((!isAdmin && !isStudent) || !currentStudentId || !selectedEnrollment) return undefined;
    const controller = new AbortController();
    const token = sessionStorage.getItem("authToken");
    Promise.all([
      getAllAvailableSubjects(token, currentStudentId, selectedEnrollment.id, controller.signal),
      getAllEnrolledSubjects(token, currentStudentId, selectedEnrollment.id, controller.signal),
    ])
      .then(([available, enrolled]) => { setAssignments(available); setSubjects(enrolled); setSubjectError(""); })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setSubjectError(requestError.message);
          toast.error(requestError.message);
        }
      })
      .finally(() => { if (!controller.signal.aborted) setSubjectLoading(false); });
    return () => controller.abort();
  }, [isAdmin, isStudent, currentStudentId, selectedEnrollment, subjectReload]);

  const availableSubjects = assignments.filter((item) =>
    item.term === term && !subjects.some((subject) => subject.subject_id === item.subject_id && subject.term === term));

  async function handleClassEnrollment(event) {
    event.preventDefault();
    if (!currentStudentId ||
        (isAdmin && !data.students.some((item) => item.id === currentStudentId)) ||
        !data.classes.some((item) => item.id === Number(classId))) {
      const message = "Select a student and class.";
      setError(message);
      toast.error(message);
      return;
    }
    setError(""); setSaving(true);
    try {
      await enrollClass(sessionStorage.getItem("authToken"), currentStudentId, Number(classId));
      toast.success("Student enrolled in class successfully. Select the enrollment to add subjects.");
      setClassId(""); setEnrollmentId(""); setEnrollmentLoading(true);
      setShowClassEnrollmentForm(false);
      setStudentEnrollmentsLoading(true);
      setEnrollmentReload((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSubjectEnrollment(event) {
    event.preventDefault();
    if (!selectedEnrollment || selectedEnrollment.status !== "active" ||
        !availableSubjects.some((item) => item.subject_id === Number(subjectId))) {
      const message = "Select an available subject and term.";
      setError(message);
      toast.error(message);
      return;
    }
    setError(""); setSaving(true);
    try {
      await enrollSubject(sessionStorage.getItem("authToken"), currentStudentId, selectedEnrollment.id, Number(subjectId), term);
      toast.success("Student enrolled in subject successfully.");
      setSubjectId(""); setSubjectLoading(true);
      setSubjectReload((value) => value + 1);
    } catch (requestError) {
      setError(requestError.message);
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (!user || (!isAdmin && !isStudent)) {
    return (
      <div className="mx-auto max-w-3xl text-slate-900">
        <h1 className="text-xl font-bold sm:text-2xl">Enrollment</h1>
        <p role={invalid ? "alert" : undefined} className="mt-4 text-sm text-slate-600">
          {!user ? "Sign in to manage enrollments." : "Only admins and students can manage enrollments."}
        </p>
        <Link to={user ? "/class" : "/login"} className="mt-3 inline-block text-sm font-semibold text-indigo-600">
          {user ? "View classes" : "Sign in"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl text-slate-900">
      <h1 className="text-xl font-bold sm:text-2xl">Student enrollment</h1>
      {loadError ? (
        <div className="mt-4"><p role="alert" className="text-sm text-red-700">{loadError}</p>
          <button type="button" className="mt-2 text-sm font-semibold text-indigo-600" onClick={() => { setLoadError(""); setReload((value) => value + 1); }}>Try again</button>
        </div>
      ) : !data ? <p className="mt-4 text-sm text-slate-600">Loading students and classes...</p> : (
        <section className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-600">
            {isAdmin
              ? "Enroll a student in a class, then select subjects for each term."
              : "Enroll yourself in a class, then select subjects for each term."} A student can have one active class per academic year.
          </p>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {isStudent && !currentStudentId && (
            <p role="alert" className="text-sm text-red-700">
              Your account does not include a student ID. Sign out and sign in again.
            </p>
          )}
          {currentStudentId && (
            <button
              type="button"
              className={buttonClass}
              disabled={saving}
              onClick={() => {
                setShowClassEnrollmentForm((visible) => !visible);
                setError("");
              }}
            >
              {showClassEnrollmentForm
                ? "Cancel enrollment"
                : isAdmin
                  ? "Enroll student"
                  : "Enroll myself"}
            </button>
          )}
          {isAdmin && (
            <div className="border-t border-slate-200 pt-4">
              <h2 className="font-semibold">Enrolled students</h2>
              {studentEnrollmentsLoading ? (
                <p className="mt-2 text-sm text-slate-600">Loading enrolled students...</p>
              ) : studentEnrollmentsError ? (
                <div>
                  <p role="alert" className="mt-2 text-sm text-red-700">{studentEnrollmentsError}</p>
                  <button type="button" className="mt-2 text-sm font-semibold text-indigo-600" onClick={() => {
                    setStudentEnrollmentsLoading(true);
                    setEnrollmentReload((value) => value + 1);
                  }}>Retry loading enrolled students</button>
                </div>
              ) : studentEnrollments.length ? (
                <ul className="mt-2 space-y-3 text-sm text-slate-700">
                  {studentEnrollments.map(({ student, enrollments }) => (
                    <li key={student.id} className="rounded-lg border border-slate-200 p-3">
                      <p className="font-medium">{student.first_name} {student.last_name} ({student.admission_no})</p>
                      <ul className="mt-2 space-y-1 text-slate-600">
                        {enrollments.map((item) => (
                          <li key={item.id}>{item.class_name} ({item.academic_year}) - <span className="capitalize">{item.status}</span></li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-600">No students are enrolled in a class yet.</p>
              )}
            </div>
          )}
          {isAdmin && (
            <>
              <label className="block text-sm font-medium text-slate-700">Student
                <select className={selectClass} value={studentId} disabled={saving} onChange={(event) => {
                  const value = event.target.value;
                  setStudentId(value); setEnrollments([]); setEnrollmentId(""); setAssignments([]); setSubjects([]);
                  setEnrollmentLoading(Boolean(value)); setEnrollmentError(""); setSubjectError(""); setTerm(""); setSubjectId(""); setError("");
                }}>
                  <option value="">Select a student</option>
                  {data.students.map((item) => <option key={item.id} value={item.id}>{item.first_name} {item.last_name} ({item.admission_no})</option>)}
                </select>
              </label>
              {!data.students.length && <p className="text-sm text-slate-600">No active students are available.</p>}
            </>
          )}
          {showClassEnrollmentForm && (
            <form onSubmit={handleClassEnrollment} className="space-y-4 border-t border-slate-200 pt-4">
              <h2 className="font-semibold">Enroll in a class</h2>
              <label className="block text-sm font-medium text-slate-700">Class
                <select className={selectClass} value={classId} required disabled={saving} onChange={(event) => setClassId(event.target.value)}>
                  <option value="">Select a class</option>
                  {data.classes.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.academic_year})</option>)}
                </select>
              </label>
              {!data.classes.length && <p className="text-sm text-slate-600">No classes are available. <Link className="text-indigo-600" to="/class/new">Create a class</Link>.</p>}
              <button type="submit" className={buttonClass} disabled={saving || !currentStudentId || !classId}>Enroll in class</button>
            </form>
          )}
          {currentStudentId && (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <div>
                <h2 className="font-semibold">Enrolled classes</h2>
                {enrollmentLoading ? (
                  <p className="mt-2 text-sm text-slate-600">Loading enrollments...</p>
                ) : enrollmentError ? (
                  <div>
                    <p role="alert" className="mt-2 text-sm text-red-700">{enrollmentError}</p>
                    <button type="button" className="mt-2 text-sm font-semibold text-indigo-600" onClick={() => {
                      setEnrollmentLoading(true);
                      setEnrollmentReload((value) => value + 1);
                    }}>Retry loading enrollments</button>
                  </div>
                ) : enrollments.length ? (
                  <ul className="mt-2 space-y-2 text-sm text-slate-700">
                    {enrollments.map((item) => (
                      <li key={item.id} className="rounded-lg border border-slate-200 px-3 py-2">
                        {item.class_name} ({item.academic_year}) - <span className="capitalize">{item.status}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-600">No class enrollments yet.</p>
                )}
              </div>
              <h2 className="font-semibold">Subject enrollment</h2>
              {enrollmentLoading ? <p className="text-sm text-slate-600">Loading enrollments...</p> : enrollmentError ? (
                <div><p role="alert" className="text-sm text-red-700">{enrollmentError}</p>
                  <button type="button" className="mt-2 text-sm font-semibold text-indigo-600" onClick={() => { setEnrollmentLoading(true); setEnrollmentReload((value) => value + 1); }}>Retry loading enrollments</button>
                </div>
              ) : (
                <>
                  <label className="block text-sm font-medium text-slate-700">Class enrollment
                    <select className={selectClass} value={enrollmentId} disabled={saving} onChange={(event) => {
                      const value = event.target.value; setEnrollmentId(value); setAssignments([]); setSubjects([]);
                      setSubjectLoading(Boolean(value)); setSubjectError(""); setTerm(""); setSubjectId(""); setError("");
                    }}>
                      <option value="">Select an enrollment</option>
                      {enrollments.map((item) => <option key={item.id} value={item.id}>{item.class_name} ({item.academic_year}) - {item.status}</option>)}
                    </select>
                  </label>
                  {!enrollments.length && <p className="text-sm text-slate-600">This student has no class enrollments.</p>}
                </>
              )}
              {selectedEnrollment && (subjectLoading ? <p className="text-sm text-slate-600">Loading subjects...</p> : subjectError ? (
                <div><p role="alert" className="text-sm text-red-700">{subjectError}</p>
                  <button type="button" className="mt-2 text-sm font-semibold text-indigo-600" onClick={() => { setSubjectLoading(true); setSubjectReload((value) => value + 1); }}>Retry loading subjects</button>
                </div>
              ) : (
                <>
                  {selectedEnrollment.status === "active" ? (
                    <form onSubmit={handleSubjectEnrollment} className="space-y-4">
                      <label className="block text-sm font-medium text-slate-700">Term
                        <select className={selectClass} value={term} required disabled={saving} onChange={(event) => { setTerm(event.target.value); setSubjectId(""); }}>
                          <option value="">Select a term</option><option value="first">First term</option><option value="second">Second term</option><option value="third">Third term</option>
                        </select>
                      </label>
                      <label className="block text-sm font-medium text-slate-700">Subject
                        <select className={selectClass} value={subjectId} required disabled={saving || !term} onChange={(event) => setSubjectId(event.target.value)}>
                          <option value="">Select a subject</option>
                          {availableSubjects.map((item) => <option key={item.subject_id} value={item.subject_id}>{item.subject_name} ({item.subject_code})</option>)}
                        </select>
                      </label>
                      {term && !availableSubjects.length && <p className="text-sm text-slate-600">No additional subjects are available for this term.</p>}
                      <button type="submit" className={buttonClass} disabled={saving || !term || !subjectId}>Enroll in subject</button>
                    </form>
                  ) : <p className="text-sm text-slate-600">Subjects can only be added to active enrollments.</p>}
                  <div><h3 className="font-semibold">Enrolled subjects</h3>
                    {subjects.length ? <ul className="mt-2 space-y-1 text-sm text-slate-700">{subjects.map((item) => <li key={`${item.subject_id}-${item.term}`}>{item.subject_name} ({item.subject_code}) - {item.term} term</li>)}</ul> : <p className="mt-2 text-sm text-slate-600">No subjects enrolled yet.</p>}
                  </div>
                </>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
