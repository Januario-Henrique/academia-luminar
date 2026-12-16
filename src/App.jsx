import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout, GuestOnly, Only, PublicLayout } from "./layouts";
import Home from "./pages/Home";
import { ForgotPassword, Login, Register } from "./pages/Auth";
import Overview from "./pages/Overview";
import { Children, Enroll } from "./pages/parent";
import Payments from "./pages/payments";
import { Requests, Sessions, Students, Tutors, Calendar } from "./pages/staff";

const only = (roles, el) => <Only roles={roles}>{el}</Only>;
const guest = (el) => <GuestOnly>{el}</GuestOnly>;

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={guest(<Login />)} />
        <Route path="register" element={guest(<Register />)} />
        <Route path="forgot-password" element={guest(<ForgotPassword />)} />
      </Route>
      <Route path="app" element={<AppLayout />}>
        <Route index element={<Overview />} />
        <Route path="children" element={only(["parent"], <Children />)} />
        <Route path="enroll" element={only(["parent"], <Enroll />)} />
        <Route path="payments" element={only(["parent", "admin"], <Payments />)} />
        <Route path="requests" element={only(["admin"], <Requests />)} />
        <Route path="tutors" element={only(["admin"], <Tutors />)} />
        <Route path="calendar" element={only(["tutor"], <Calendar />)} />
        <Route path="students" element={only(["tutor"], <Students />)} />
        <Route path="sessions" element={only(["tutor"], <Sessions />)} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
