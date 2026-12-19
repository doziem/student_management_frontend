import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import {
  assignSubject,
  getAllClassSubjects,
  getAllTeachers,
} from "../services/assignments.js";
import { getAllClasses } from "../services/classes.js";
import { getAllSubjects } from "../services/subjects.js";

const selectClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function AssignSubject() {
  const { user, invalid } = useOutletContext();
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [term, setTerm] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentReload, setAssignmentReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return undefined;
    const controller = new AbortController();
    const token = sessionStorage.getItem("authToken");
    Promise.all([
      getAllClasses(token, controller.signal),
      getAllSubjects(token, controller.signal),
      getAllTeachers(token, controller.signal),
    ])
      .then(([classes, subjects, teachers]) => {
        setData({ classes, subjects, teachers });
        setLoadError("");
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setLoadError(requestError.message);
          toast.error(requestError.message);
        }
      });
    return () => controller.abort();
  }, [user, reload]);

  useEffect(() => {
    if (user?.role !== "admin" || !classId) return undefined;
    const controller = new AbortController();
    getAllClassSubjects(sessionStorage.getItem("authToken"), Number(classId), controller.signal)
      .then((items) => {
        setAssignments(items);
        setAssignmentError("");
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setAssignmentError(requestError.message);
          toast.error(requestError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setAssignmentsLoading(false);
      });
    return () => controller.abort();
  }, [classId, user, assignmentReload]);

  const currentAssignment = assignments.find((item) => item.subject_id === Number(subjectId) && item.term === term);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const subject = data.subjects.find((item) => item.id === Number(subjectId));
    const teacher = data.teachers.find((item) => item.id === Number(teacherId));
    const selectedClass = data.classes.find((item) => item.id === Number(classId));
    if (!selectedClass || !subject || !teacher || !["first", "second", "third"].includes(term)) {
      const message = "Select a class, subject, teacher and term.";
      setError(message);
      toast.error(message);
      return;
    }

    setSaving(true);
    try {
      await assignSubject(sessionStorage.getItem("authToken"), selectedClass.id, subject.id, teacher.id, term);
      const saved = {
        subject_id: subject.id,
        subject_name: subject.name,
        subject_code: subject.code,
        teacher_id: teacher.id,
        teacher_first_name: teacher.first_name,
        teacher_last_name: teacher.last_name,
        term,
      };
      setAssignments((items) => [...items.filter((item) => item.subject_id !== subject.id || item.term !== term), saved]);
      toast.success(`${subject.name} was assigned to ${teacher.first_name} ${teacher.last_name} for ${selectedClass.name} (${term} term).`);
    } catch (requestError) {
      setError(requestError.message);
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl text-slate-900">
        <h1 className="text-xl font-bold sm:text-2xl">Assign subjects to classes</h1>
        <p role={invalid ? "alert" : undefined} className="mt-4 text-sm text-slate-600">
          {!user ? "Sign in as an admin to assign subjects." : "Only admins can assign subjects."}
        </p>
        <Link to={user ? "/subject" : "/login"} className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800">
          {user ? "View subjects" : "Sign in"}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl text-slate-900">
      <h1 className="text-xl font-bold sm:text-2xl">Assign subjects to classes</h1>
      {loadError ? (
        <div className="mt-4">
          <p role="alert" className="text-sm text-red-700">{loadError}</p>
          <button type="button" onClick={() => { setLoadError(""); setReload((value) => value + 1); }} className="mt-2 text-sm font-semibold text-indigo-600">
            Try again
          </button>
        </div>
      ) : !data ? (
        <p className="mt-4 text-sm text-slate-600">Loading classes, subjects and teachers...</p>
      ) : (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-600">Choose a class, subject, term and the teacher who will teach it.</p>
          {(!data.classes.length || !data.subjects.length || !data.teachers.length) && (
            <p className="mt-3 text-sm text-slate-600">At least one class, subject and active teacher is required.</p>
          )}
          {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Class
              <select className={selectClass} value={classId} required disabled={saving} onChange={(event) => {
                const value = event.target.value;
                setClassId(value);
                setAssignments([]);
                setAssignmentsLoading(Boolean(value));
                setAssignmentError("");
                setError("");
              }}>
                <option value="">Select a class</option>
                {data.classes.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.academic_year})</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Subject
              <select className={selectClass} value={subjectId} required disabled={saving} onChange={(event) => setSubjectId(event.target.value)}>
                <option value="">Select a subject</option>
                {data.subjects.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.code})</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Term
              <select className={selectClass} value={term} required disabled={saving} onChange={(event) => setTerm(event.target.value)}>
                <option value="">Select a term</option>
                <option value="first">First term</option>
                <option value="second">Second term</option>
                <option value="third">Third term</option>
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Teacher
              <select className={selectClass} value={teacherId} required disabled={saving} onChange={(event) => setTeacherId(event.target.value)}>
                <option value="">Select a teacher</option>
                {data.teachers.map((item) => <option key={item.id} value={item.id}>{item.first_name} {item.last_name} ({item.staff_no})</option>)}
              </select>
            </label>
            {currentAssignment && (
              <p className="text-sm text-amber-700">
                This subject is already assigned for {term} term to {currentAssignment.teacher_id === null
                  ? "no teacher"
                  : `${currentAssignment.teacher_first_name} ${currentAssignment.teacher_last_name}`}.
                Saving will replace the teacher for this class and term.
              </p>
            )}
            {assignmentsLoading && <p className="text-sm text-slate-600">Loading current assignments...</p>}
            {assignmentError && (
              <div>
                <p role="alert" className="text-sm text-red-700">{assignmentError}</p>
                <button type="button" onClick={() => { setAssignmentsLoading(true); setAssignmentReload((value) => value + 1); }} className="mt-2 text-sm font-semibold text-indigo-600">
                  Retry loading assignments
                </button>
              </div>
            )}
            <button type="submit" disabled={saving || assignmentsLoading || Boolean(assignmentError) || !classId || !data.classes.length || !data.subjects.length || !data.teachers.length} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              {saving ? "Saving..." : currentAssignment ? "Update assignment" : "Assign subject"}
            </button>
          </form>
          {classId && !assignmentsLoading && !assignmentError && (
            <div className="mt-6 border-t border-slate-200 pt-4">
              <h2 className="font-semibold">Current assignments</h2>
              {assignments.length === 0 ? (
                <p className="mt-2 text-sm text-slate-600">No subjects assigned to this class yet.</p>
              ) : (
                <ul className="mt-2 space-y-2 text-sm text-slate-700">
                  {assignments.map((item) => (
                    <li key={`${item.subject_id}-${item.term}`}>
                      {item.subject_name} ({item.subject_code}) - {item.term} term - {item.teacher_id === null ? "No teacher" : `${item.teacher_first_name} ${item.teacher_last_name}`}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      )}
      <Link to="/subject" className="mt-4 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800">
        View subjects
      </Link>
    </div>
  );
}

export default AssignSubject;
