import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const MyProfile = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  return <Navigate to={`/employees/${user.id}`} replace />;
};

export default MyProfile;
