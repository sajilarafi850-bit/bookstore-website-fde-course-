import { Navigate } from "react-router-dom";

// UX-only route guard: hides admin/protected pages in the UI.
// Real permission checks are always enforced on the backend via JWT.
export default function ProtectedRoute({ user, requiredRole, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/books" replace />;
  }

  return children;
}
