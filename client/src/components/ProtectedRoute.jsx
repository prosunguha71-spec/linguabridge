import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

// Only logged-in users get in. If they have not chosen languages yet,
// send them to onboarding (except on the onboarding page itself).
export default function ProtectedRoute({ children, needsOnboarding = true }) {
  const { user, profile, loading } = useAuth();

  if (loading) return <p className="center">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (needsOnboarding && profile && !profile.teach_language) {
    return <Navigate to="/onboarding" replace />;
  }
  return children;
}
