import { Route, Routes } from "react-router-dom";
import AppShell from "./layouts/AppShell";
import Dashboard from "./pages/Dashboard";
import Education from "./pages/Education";
import Leads from "./pages/Leads";
import Students from "./pages/Students";
import Directions from "./pages/Directions";
import Rooms from "./pages/Rooms";
import Groups from "./pages/Groups";
import Teachers from "./pages/Teachers";
import Finance from "./pages/Finance";
import Settings from "./pages/Settings";
import EducationSettings from "./pages/EducationSettings";
import FormsChat from "./pages/FormsChat";
import Integrations from "./pages/Integrations";
import Market from "./pages/Market";
import Reports from "./pages/Reports";
import Attendance from "./pages/Attendance";
import Archive from "./pages/Archive";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./auth/ProtectedRoute";
import HomeRedirect from "./auth/HomeRedirect";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/education" element={<Education />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/students" element={<Students />} />
        <Route path="/directions" element={<Directions />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/teachers" element={<Teachers />} />
        <Route path="/finance" element={<Finance />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/education" element={<EducationSettings />} />
        <Route path="/settings/forms" element={<FormsChat />} />
        <Route path="/settings/integrations" element={<Integrations />} />
        <Route path="/market" element={<Market />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
