import { useState } from "react";
import { toast } from "react-toastify";

const fieldClass = "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const buttonClass = "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60";

export default function ResultForm({ options, editing, initialExamType, showCancel, busy, saving, onSave, onCancel, role }) {
  const initialOption = editing && options.find((item) =>
    item.enrollment_id === editing.enrollment_id && item.subject_id === editing.subject_id && item.term === editing.term);
  const [classId, setClassId] = useState(initialOption ? String(initialOption.class_id) : "");
  const [term, setTerm] = useState(editing?.term || "");
  const [subjectId, setSubjectId] = useState(editing ? String(editing.subject_id) : "");
  const [enrollmentId, setEnrollmentId] = useState(editing ? String(editing.enrollment_id) : "");
  const [examType, setExamType] = useState(editing?.exam_type || initialExamType);
  const [score, setScore] = useState(editing ? String(editing.score) : "");
  const [maxScore, setMaxScore] = useState(editing ? String(editing.max_score) : "100");
  const [remarks, setRemarks] = useState(editing?.remarks || "");
  const [validationError, setValidationError] = useState("");
  const classWide = !editing && Boolean(initialExamType);

  const classes = [...new Map(options.map((item) => [item.class_id, item])).values()];
  const subjects = [...new Map(options.filter((item) =>
    item.class_id === Number(classId) && item.term === term).map((item) => [item.subject_id, item])).values()];
  const students = options.filter((item) =>
    item.class_id === Number(classId) && item.term === term && item.subject_id === Number(subjectId));
  const classStudents = [...new Map(options.filter((item) =>
    item.class_id === Number(classId) && item.term === term).map((item) =>
    [item.enrollment_id, item])).values()];

  function submit(event) {
    event.preventDefault();
    const selected = classWide
      ? classStudents.length > 0
      : students.some((item) => item.enrollment_id === Number(enrollmentId));
    const numericScore = Number(score);
    const numericMax = Number(maxScore);
    if (!selected || !subjectId || !["assignment", "test", "exam"].includes(examType) ||
        score.trim() === "" || maxScore.trim() === "" || !Number.isFinite(numericScore) ||
        !Number.isFinite(numericMax) || numericScore < 0 || numericMax <= 0 ||
        numericScore > numericMax || numericMax > 999.99) {
      const message = classWide
        ? "Select a class and term with enrolled students, then enter a valid score no greater than the maximum."
        : "Select an assigned student and enter a valid score no greater than the maximum.";
      setValidationError(message);
      toast.error(message);
      return;
    }
    setValidationError("");
    const payload = {
      subject_id: Number(subjectId), term,
      exam_type: examType, score: numericScore, max_score: numericMax,
      remarks: remarks.trim() || null,
    };
    onSave(classWide
      ? classStudents.map((item) => ({
          ...payload,
          enrollment_id: item.enrollment_id,
        }))
      : { ...payload, enrollment_id: Number(enrollmentId) });
  }

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">{editing ? "Edit result" : "Record a result"}</h2>
      <p className="mt-2 text-sm text-slate-600">
        {classWide
          ? "The score will be recorded for every student enrolled in the selected class and term."
          : role === "teacher"
          ? "Choose a student enrolled in a class and subject assigned to you for the selected term."
          : "Choose any student enrolled in the selected class, subject and term."}
      </p>
      {!options.length && (
        <p className="mt-3 text-sm text-slate-600">
          {role === "teacher"
            ? "No assigned classes or subjects are available. Ask an admin to assign you to a class and subject, and ensure students are enrolled."
            : "No student enrollment options are available. Ensure students are enrolled in a class and subject."}
        </p>
      )}
      {validationError && <p role="alert" className="mt-3 text-sm text-red-700">{validationError}</p>}
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block text-sm font-medium text-slate-700">Class
          <select className={fieldClass} value={classId} required disabled={busy || Boolean(editing)} onChange={(event) => {
            setClassId(event.target.value); setTerm(""); setSubjectId(""); setEnrollmentId("");
          }}>
            <option value="">Select a class</option>
            {classes.map((item) => <option key={item.class_id} value={item.class_id}>{item.class_name} ({item.academic_year})</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">Term
          <select className={fieldClass} value={term} required disabled={busy || Boolean(editing) || !classId} onChange={(event) => {
            setTerm(event.target.value); setSubjectId(""); setEnrollmentId("");
          }}>
            <option value="">Select a term</option><option value="first">First term</option><option value="second">Second term</option><option value="third">Third term</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">Subject
          <select className={fieldClass} value={subjectId} required disabled={busy || Boolean(editing) || !term} onChange={(event) => {
            setSubjectId(event.target.value); setEnrollmentId("");
          }}>
            <option value="">Select a subject</option>
            {subjects.map((item) => <option key={item.subject_id} value={item.subject_id}>{item.subject_name} ({item.subject_code})</option>)}
          </select>
        </label>
        {term && !subjects.length && <p className="text-sm text-slate-600">No enrolled students are available for this class and term.</p>}
        {!classWide && (
          <label className="block text-sm font-medium text-slate-700">Student
            <select className={fieldClass} value={enrollmentId} required disabled={busy || Boolean(editing) || !subjectId} onChange={(event) => setEnrollmentId(event.target.value)}>
              <option value="">Select a student</option>
              {students.map((item) => <option key={item.enrollment_id} value={item.enrollment_id}>{item.student_first_name} {item.student_last_name} ({item.admission_no})</option>)}
            </select>
          </label>
        )}
        <label className="block text-sm font-medium text-slate-700">Exam type
          <select className={fieldClass} value={examType} required disabled={busy || Boolean(editing) || Boolean(initialExamType)} onChange={(event) => setExamType(event.target.value)}>
            <option value="">Select a type</option><option value="assignment">Assignment</option><option value="test">Test</option><option value="exam">Exam</option>
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">Score
            <input className={fieldClass} type="number" min="0" max="999.99" step="0.01" value={score} required disabled={busy} onChange={(event) => setScore(event.target.value)} />
          </label>
          <label className="block text-sm font-medium text-slate-700">Maximum score
            <input className={fieldClass} type="number" min="0.01" max="999.99" step="0.01" value={maxScore} required disabled={busy} onChange={(event) => setMaxScore(event.target.value)} />
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-700">Remarks (optional)
          <textarea className={fieldClass} maxLength={255} value={remarks} disabled={busy} onChange={(event) => setRemarks(event.target.value)} />
        </label>
        <div className="flex gap-2">
          <button type="submit" className={buttonClass} disabled={busy || (!classWide && !enrollmentId) || !options.length}>{saving ? "Saving..." : editing ? "Save changes" : classWide ? "Record for class" : "Record result"}</button>
          {showCancel && <button type="button" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" disabled={busy} onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </section>
  );
}
