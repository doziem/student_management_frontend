import "./App.css";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Layout from "./component/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Class from "./pages/Class.jsx";
import Subject from "./pages/Subject.jsx";
import CreateClasses from "./pages/CreateClasses.jsx";
import CreateSubjects from "./pages/CreateSubjects.jsx";
import AssignSubject from "./pages/AssignSubject.jsx";
import Result from "./pages/Result.jsx";
import CreateResult from "./pages/CreateResult.jsx";
import CreateAssignment from "./pages/CreateAssignment.jsx";
import Profile from "./pages/Profile.jsx";
import Settings from "./pages/Settings.jsx";
import Enrollment from "./pages/Enrollment.jsx";
import Auth from "./pages/Auth.jsx";
import Offerings from "./pages/Offerings.jsx";

function App() {
  return (
    <>
      <Routes>
        <Route path="login" element={<Auth key="login" mode="login" />} />
        <Route
          path="register"
          element={<Auth key="register" mode="register" />}
        />
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="offerings" element={<Offerings />} />
          <Route path="class" element={<Class />} />
          <Route path="class/new" element={<CreateClasses />} />
          <Route path="subject" element={<Subject />} />
          <Route path="subject/new" element={<CreateSubjects />} />
          <Route path="subject/assign" element={<AssignSubject />} />
          <Route path="result" element={<Result />} />
          <Route path="result/new" element={<CreateResult />} />
          <Route path="assignment/new" element={<CreateAssignment />} />
          <Route path="profile" element={<Profile />} />
          <Route path="enrollment" element={<Enrollment />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={4000} newestOnTop />
    </>
  );
}

export default App;
