import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";

interface AttendanceRecord {
  id: string;
  user_id: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: string;
  profiles?: { full_name: string | null } | null;
}

const statusStyles: Record<string, string> = {
  present: "bg-success/10 text-success border-success/20",
  late: "bg-warning/10 text-warning border-warning/20",
  absent: "bg-destructive/10 text-destructive border-destructive/20",
  "half-day": "bg-info/10 text-info border-info/20",
};

const AttendanceTable = () => {
  const { isAdmin } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("attendance")
        .select("id, user_id, date, check_in, check_out, status, profiles(full_name)")
        .order("date", { ascending: false })
        .limit(20);

      if (!error && data) {
        setRecords(data as unknown as AttendanceRecord[]);
      }
      setLoading(false);
    };
    fetchAttendance();

    // Realtime subscription
    const channel = supabase
      .channel("attendance-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "attendance" }, () => {
        fetchAttendance();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const formatTime = (ts: string | null) => {
    if (!ts) return "—";
    return format(new Date(ts), "hh:mm a");
  };

  const getHours = (checkIn: string | null, checkOut: string | null) => {
    if (!checkIn || !checkOut) return "—";
    const diff = Math.floor((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 1000);
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    return `${h}h ${String(m).padStart(2, "0")}m`;
  };

  return (
    <div className="stat-card overflow-hidden">
      <h3 className="text-base font-semibold text-card-foreground mb-4">
        {isAdmin ? "Today's Attendance" : "My Attendance"}
      </h3>
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : records.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">No attendance records found.</p>
      ) : (
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {isAdmin && <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">Employee</th>}
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Date</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Check In</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Check Out</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Hours</th>
                <th className="text-center px-5 py-2.5 font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  {isAdmin && (
                    <td className="px-5 py-3 font-medium text-card-foreground">
                      {r.profiles?.full_name || "Unknown"}
                    </td>
                  )}
                  <td className="px-3 py-3 text-muted-foreground text-xs">{r.date}</td>
                  <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{formatTime(r.check_in)}</td>
                  <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{formatTime(r.check_out)}</td>
                  <td className="px-3 py-3 font-mono text-xs text-card-foreground">{getHours(r.check_in, r.check_out)}</td>
                  <td className="px-5 py-3 text-center">
                    <Badge variant="outline" className={`capitalize text-xs ${statusStyles[r.status] || ""}`}>
                      {r.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceTable;
