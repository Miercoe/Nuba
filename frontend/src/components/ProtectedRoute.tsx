import { Navigate } from "react-router-dom";
import { useAuth } from "../auth";
import type { Role } from "../api";

export default function ProtectedRoute({ role, children }: { role: Role; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader">NUBA</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    const home = user.role === "admin" ? "/admin" : user.role === "partner" ? "/partner" : "/portal";
    return <Navigate to={home} replace />;
  }
  return <>{children}</>;
}
