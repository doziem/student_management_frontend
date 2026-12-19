import ResourcePage from "../component/ResourcePage.jsx";
import { createClass, deleteClass, getClasses, updateClass } from "../services/classes.js";

const config = {
  label: "Class",
  plural: "Classes",
  path: "/class",
  separateCreation: true,
  detailKey: "academic_year",
  detailLabel: "Academic year",
  detailPlaceholder: "e.g. 2026/2027",
  nameMaxLength: 50,
  detailMaxLength: 9,
  list: (token, signal, _term, page) =>
    getClasses(token, signal, page),
  create: createClass,
  update: updateClass,
  remove: deleteClass,
};

export default function Class({ createOnly = false }) {
  return <ResourcePage config={config} createOnly={createOnly} />;
}
