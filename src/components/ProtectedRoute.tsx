import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

type ProtectedRouteProps = {
  children: ReactNode;
};

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const location = useLocation();
  const { isAuthenticated, isVerified, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="spinner-cyber spinner-lg" aria-label="Loading" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  // A signed-in but unverified account must finish email verification before
  // any protected page can render.
  if (!isVerified) {
    return (
      <Navigate
        to="/verify-email"
        replace
        state={{ email: user?.email || "", from: location.pathname }}
      />
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
