import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import AuthSplash from "./AuthSplash";

export default function ProtectedRoute({ children, roles }) {
  const { user, status, loading } = useAuth();
  const location = useLocation();

  if (loading) return <AuthSplash />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (status === "REJECTED" || status === "BLOCKED") return <Navigate to="/unauthorized" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;

  return children;
}