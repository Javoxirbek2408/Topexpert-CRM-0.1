import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import AuthSplash from "./AuthSplash";

export default function HomeRedirect() {
  const { user, status, loading } = useAuth();

  if (loading) return <AuthSplash />;
  if (!user) return <Navigate to="/login" replace />;
  if (status === "PENDING") return <Navigate to="/pending" replace />;
  if (status === "REJECTED" || status === "BLOCKED") return <Navigate to="/unauthorized" replace />;

  return <Navigate to="/dashboard" replace />;
}