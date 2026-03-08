import { useEffect, useState } from "react";
import { LogIn, LogOut, CalendarX, CalendarCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";

interface Activity {
  id: string;
  user: string;
  action: string;
  time: string;
  type: "check_in" | "check_out" | "leave_request" | "leave_approved";
}

const iconMap = {
  check_in: LogIn,
  check_out: LogOut,
  leave_request: CalendarX,
  leave_approved: CalendarCheck,
};

const colorMap = {
  check_in: "text-success",
  check_out: "text-destructive",
  leave_request: "text-warning",
  leave_approved: "text-primary",
};

const RecentActivity = () => {
  const { isAdmin } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = async () => {
    const results: Activity[] = [];

    // Fetch recent attendance
    const { data: attendance } = await supabase
      .from("attendance")
      .select("id, check_in, check_out, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(10);

    if (attendance) {
      for (const a of attendance as any[]) {
        const name = a.profiles?.full_name || "Unknown";
        if (a.check_in) {
          results.push({
            id: `${a.id}-in`,
            user: name,
            action: "Checked in",
            time: format(new Date(a.check_in), "hh:mm a"),
            type: "check_in",
          });
        }
        if (a.check_out) {
          results.push({
            id: `${a.id}-out`,
            user: name,
            action: "Checked out",
            time: format(new Date(a.check_out), "hh:mm a"),
            type: "check_out",
          });
        }
      }
    }

    // Fetch recent leave requests
    const { data: leaves } = await supabase
      .from("leave_requests")
      .select("id, status, leave_type, created_at, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(10);

    if (leaves) {
      for (const l of leaves as any[]) {
        const name = l.profiles?.full_name || "Unknown";
        results.push({
          id: l.id,
          user: name,
          action: l.status === "approved" ? "Leave approved" : `Applied for ${l.leave_type}`,
          time: format(new Date(l.created_at), "hh:mm a"),
          type: l.status === "approved" ? "leave_approved" : "leave_request",
        });
      }
    }

    // Sort by time descending and take top 8
    results.sort((a, b) => b.id.localeCompare(a.id));
    setActivities(results.slice(0, 8));
    setLoading(false);
  };

  useEffect(() => {
    fetchActivities();

    const ch1 = supabase
      .channel("activity-attendance")
      .on("postgres_changes", { event: "*", schema: "public", table: "attendance" }, () => fetchActivities())
      .subscribe();

    const ch2 = supabase
      .channel("activity-leaves")
      .on("postgres_changes", { event: "*", schema: "public", table: "leave_requests" }, () => fetchActivities())
      .subscribe();

    return () => {
      supabase.removeChannel(ch1);
      supabase.removeChannel(ch2);
    };
  }, []);

  return (
    <div className="stat-card">
      <h3 className="text-base font-semibold text-card-foreground mb-4">Recent Activity</h3>
      {loading ? (
        <div className="flex justify-center py-6">
          <div className="animate-spin w-5 h-5 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : activities.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">No recent activity.</p>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => {
            const Icon = iconMap[activity.type];
            return (
              <div key={activity.id} className="flex items-center gap-3 py-1.5">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <Icon className={`w-4 h-4 ${colorMap[activity.type]}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-card-foreground truncate">{activity.user}</p>
                  <p className="text-xs text-muted-foreground">{activity.action}</p>
                </div>
                <span className="text-xs text-muted-foreground font-mono flex-shrink-0">{activity.time}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
