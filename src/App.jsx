import "./App.css";
import { Route, Routes } from "react-router-dom";
import Layout from "./component/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Class from "./pages/Class.jsx";
import Subject from "./pages/Subject.jsx";
import Result from "./pages/Result.jsx";
import Messages from "./pages/Messages.jsx";
import Settings from "./pages/Settings.jsx";
import Auth from "./pages/Auth.jsx";

function App() {
  return (
    <Routes>
      <Route path="login" element={<Auth key="login" mode="login" />} />
      <Route path="register" element={<Auth key="register" mode="register" />} />
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="class" element={<Class />} />
        <Route path="subject" element={<Subject />} />
        <Route path="result" element={<Result />} />
        <Route path="messages" element={<Messages />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
