import ResourcePage from "../component/ResourcePage.jsx";
import { createSubject, deleteSubject, getSubjects, updateSubject } from "../services/subjects.js";

const config = {
  label: "Subject",
  plural: "Subjects",
  path: "/subject",
  separateCreation: true,
  assignmentPath: "/subject/assign",
  termFilter: true,
  termField: true,
  detailKey: "code",
  detailLabel: "Subject code",
  nameMaxLength: 100,
  detailMaxLength: 20,
  list: getSubjects,
  create: createSubject,
  update: updateSubject,
  remove: deleteSubject,
};

export default function Subject({ createOnly = false }) {
  return <ResourcePage config={config} createOnly={createOnly} />;
}
