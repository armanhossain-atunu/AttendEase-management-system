// Employee directory page
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Users, Mail, Shield, User, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  department: string | null;
  role: string | null;
  avatar_url: string | null;
  employee_id: string | null;
}

const Employees = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfiles = async () => {
      setLoading(true);
      // RLS handles access: admins see all, users see own profile
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, department, role, avatar_url, employee_id")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setProfiles(data);
      }
      setLoading(false);
    };
    fetchProfiles();
  }, []);

  return (
    <DashboardLayout
      title="Employees"
      subtitle={isAdmin ? "View and manage all team members." : "Your profile information."}
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : profiles.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          No employees found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {profiles.map((emp) => (
            <div key={emp.id} onClick={() => navigate(`/employees/${emp.id}`)} className="stat-card flex items-start gap-4 cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all">
              <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                {emp.id === user?.id ? (
                  <User className="w-5 h-5 text-primary" />
                ) : (
                  <Users className="w-5 h-5 text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h4 className="font-semibold text-card-foreground text-sm truncate">
                    {emp.full_name || "Unnamed"}
                  </h4>
                  {emp.id === user?.id && (
                    <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                      You
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="font-mono text-primary/70">{emp.employee_id || "—"}</span>
                  {" · "}{emp.role || "Employee"}{emp.department ? ` · ${emp.department}` : ""}
                </p>
                {emp.email && (
                  <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
                    <Mail className="w-3 h-3" />
                    <span className="truncate">{emp.email}</span>
                  </div>
                )}
                <ChevronRight className="w-4 h-4 text-muted-foreground/40 ml-auto flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      {isAdmin && (
        <p className="text-xs text-muted-foreground mt-4 flex items-center gap-1">
          <Shield className="w-3 h-3" /> Showing all {profiles.length} employee(s) — Admin view
        </p>
      )}
    </DashboardLayout>
  );
};

export default Employees;
