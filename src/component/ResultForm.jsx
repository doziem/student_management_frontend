import { useState } from "react";
import { toast } from "react-toastify";
import { gradeFor } from "../services/results.js";

const fieldClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const buttonClass =
  "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60";
const scoreTypes = [
  { key: "test_score", label: "Test score", max: 20 },
  { key: "assignment_score", label: "Assignment score", max: 20 },
  { key: "exam_score", label: "Exam score", max: 60 },
];

export default function ResultForm({
  options,
  editing,
  showCancel,
  busy,
  saving,
  onSave,
  onCancel,
  role,
}) {
  const initialOption =
    editing &&
    options.find(
      (item) =>
        item.enrollment_id === editing.enrollment_id &&
        item.subject_id === editing.subject_id &&
        item.term === editing.term,
    );
  const [classId, setClassId] = useState(
    initialOption ? String(initialOption.class_id) : "",
  );
  const [term, setTerm] = useState(editing?.term || "");
  const [subjectId, setSubjectId] = useState(
    editing ? String(editing.subject_id) : "",
  );
  const [enrollmentId, setEnrollmentId] = useState(
    editing ? String(editing.enrollment_id) : "",
  );
  const [testScore, setTestScore] = useState(
    editing?.test_score === null ? "" : String(editing?.test_score ?? ""),
  );
  const [assignmentScore, setAssignmentScore] = useState(
    editing?.assignment_score === null
      ? ""
      : String(editing?.assignment_score ?? ""),
  );
  const [examScore, setExamScore] = useState(
    editing?.exam_score === null ? "" : String(editing?.exam_score ?? ""),
  );
  const [remarks, setRemarks] = useState(editing?.remarks || "");
  const [validationError, setValidationError] = useState("");

  const classes = [
    ...new Map(options.map((item) => [item.class_id, item])).values(),
  ];
  const subjects = [
    ...new Map(
      options
        .filter(
          (item) =>
            item.class_id === Number(classId) && item.term === term,
        )
        .map((item) => [item.subject_id, item]),
    ).values(),
  ];
  const students = options.filter(
    (item) =>
      item.class_id === Number(classId) &&
      item.term === term &&
      item.subject_id === Number(subjectId),
  );
  const scoreValues = {
    test_score: testScore,
    assignment_score: assignmentScore,
    exam_score: examScore,
  };
  const numericScores = Object.fromEntries(
    Object.entries(scoreValues).map(([key, value]) => [key, Number(value)]),
  );
  const allScoresEntered = Object.values(scoreValues).every(
    (value) => value.trim() !== "",
  );
  const allScoresValid =
    allScoresEntered &&
    Number.isFinite(numericScores.test_score) &&
    numericScores.test_score >= 0 &&
    numericScores.test_score <= 20 &&
    Number.isFinite(numericScores.assignment_score) &&
    numericScores.assignment_score >= 0 &&
    numericScores.assignment_score <= 20 &&
    Number.isFinite(numericScores.exam_score) &&
    numericScores.exam_score >= 0 &&
    numericScores.exam_score <= 60;
  const totalScore = allScoresValid
    ? Object.values(numericScores).reduce((sum, value) => sum + value, 0)
    : null;
  const grade = totalScore === null ? "-" : gradeFor(totalScore);

  function submit(event) {
    event.preventDefault();
    const selected = students.some(
      (item) => item.enrollment_id === Number(enrollmentId),
    );
    if (!selected || !allScoresValid) {
      const message =
        "Select a student and enter valid test (0-20), assignment (0-20), and exam (0-60) scores.";
      setValidationError(message);
      toast.error(message);
      return;
    }
    setValidationError("");
    onSave({
      enrollment_id: Number(enrollmentId),
      subject_id: Number(subjectId),
      term,
      test_score: numericScores.test_score,
      assignment_score: numericScores.assignment_score,
      exam_score: numericScores.exam_score,
      total_score: totalScore,
      grade,
      remarks: remarks.trim() || null,
    });
  }

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">
        {editing ? "Edit combined result" : "Record combined result"}
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {role === "teacher"
          ? "Choose a student enrolled in a class and subject assigned to you."
          : "Choose a student enrolled in the selected class and subject."}
        {" "}The test, assignment, and exam scores are stored together as one result.
      </p>
      {!options.length && (
        <p className="mt-3 text-sm text-slate-600">
          No student enrollment options are available.
        </p>
      )}
      {validationError && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {validationError}
        </p>
      )}
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Class
          <select
            className={fieldClass}
            value={classId}
            required
            disabled={busy || Boolean(editing)}
            onChange={(event) => {
              setClassId(event.target.value);
              setTerm("");
              setSubjectId("");
              setEnrollmentId("");
            }}
          >
            <option value="">Select a class</option>
            {classes.map((item) => (
              <option key={item.class_id} value={item.class_id}>
                {item.class_name} ({item.academic_year})
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Term
          <select
            className={fieldClass}
            value={term}
            required
            disabled={busy || Boolean(editing) || !classId}
            onChange={(event) => {
              setTerm(event.target.value);
              setSubjectId("");
              setEnrollmentId("");
            }}
          >
            <option value="">Select a term</option>
            <option value="first">First term</option>
            <option value="second">Second term</option>
            <option value="third">Third term</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Subject
          <select
            className={fieldClass}
            value={subjectId}
            required
            disabled={busy || Boolean(editing) || !term}
            onChange={(event) => {
              setSubjectId(event.target.value);
              setEnrollmentId("");
            }}
          >
            <option value="">Select a subject</option>
            {subjects.map((item) => (
              <option key={item.subject_id} value={item.subject_id}>
                {item.subject_name} ({item.subject_code})
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Student
          <select
            className={fieldClass}
            value={enrollmentId}
            required
            disabled={busy || Boolean(editing) || !subjectId}
            onChange={(event) => setEnrollmentId(event.target.value)}
          >
            <option value="">Select a student</option>
            {students.map((item) => (
              <option key={item.enrollment_id} value={item.enrollment_id}>
                {item.student_first_name} {item.student_last_name} (
                {item.admission_no})
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          {scoreTypes.map(({ key, label, max }) => (
            <label key={key} className="block text-sm font-medium text-slate-700">
              {label}
              <input
                className={fieldClass}
                type="number"
                min="0"
                max={max}
                step="0.01"
                value={scoreValues[key]}
                required
                disabled={busy}
                onChange={(event) => {
                  const value = event.target.value;
                  if (key === "test_score") setTestScore(value);
                  if (key === "assignment_score") setAssignmentScore(value);
                  if (key === "exam_score") setExamScore(value);
                }}
              />
            </label>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total
            </p>
            <p className="mt-1 font-semibold">
              {totalScore === null ? "-" : `${totalScore} / 100`}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Grade
            </p>
            <p className="mt-1 font-semibold">{grade}</p>
          </div>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Remarks (optional)
          <textarea
            className={fieldClass}
            maxLength={255}
            value={remarks}
            disabled={busy}
            onChange={(event) => setRemarks(event.target.value)}
          />
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className={buttonClass}
            disabled={busy || !enrollmentId || !options.length}
          >
            {saving
              ? "Saving..."
              : editing
                ? "Save combined result"
                : "Record combined result"}
          </button>
          {showCancel && (
            <button
              type="button"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold"
              disabled={busy}
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
