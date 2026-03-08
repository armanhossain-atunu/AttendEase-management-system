import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

interface LeaveRecord {
  id: string;
  user_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  days: number;
  status: string;
  profiles?: { full_name: string | null } | null;
}

const statusStyles: Record<string, string> = {
  approved: "bg-success/10 text-success border-success/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
};

const LeaveTable = () => {
  const { isAdmin } = useAuth();
  const [records, setRecords] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const handleStatusChange = async (id: string, status: "approved" | "rejected") => {
    setUpdating(id);
    const { error } = await supabase
      .from("leave_requests")
      .update({ status })
      .eq("id", id);
    setUpdating(null);
    if (error) {
      toast.error("Failed to update status");
    } else {
      toast.success(`Leave request ${status}`);
    }
  };

  useEffect(() => {
    const fetchLeaves = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("leave_requests")
        .select("id, user_id, leave_type, start_date, end_date, days, status, profiles(full_name)")
        .order("created_at", { ascending: false })
        .limit(20);

      if (!error && data) {
        setRecords(data as unknown as LeaveRecord[]);
      }
      setLoading(false);
    };
    fetchLeaves();

    const channel = supabase
      .channel("leave-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "leave_requests" }, () => {
        fetchLeaves();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="stat-card overflow-hidden">
      <h3 className="text-base font-semibold text-card-foreground mb-4">
        {isAdmin ? "All Leave Requests" : "My Leave Requests"}
      </h3>
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : records.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">No leave requests found.</p>
      ) : (
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {isAdmin && <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">Employee</th>}
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Type</th>
                <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Duration</th>
                <th className="text-center px-3 py-2.5 font-medium text-muted-foreground">Days</th>
                <th className="text-center px-5 py-2.5 font-medium text-muted-foreground">Status</th>
                {isAdmin && <th className="text-center px-5 py-2.5 font-medium text-muted-foreground">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  {isAdmin && (
                    <td className="px-5 py-3 font-medium text-card-foreground">
                      {record.profiles?.full_name || "Unknown"}
                    </td>
                  )}
                  <td className="px-3 py-3 text-muted-foreground">{record.leave_type}</td>
                  <td className="px-3 py-3 text-muted-foreground font-mono text-xs">
                    {record.start_date} — {record.end_date}
                  </td>
                  <td className="px-3 py-3 text-center text-card-foreground">{record.days}</td>
                  <td className="px-5 py-3 text-center">
                    <Badge variant="outline" className={`capitalize text-xs ${statusStyles[record.status] || ""}`}>
                      {record.status}
                    </Badge>
                  </td>
                  {isAdmin && (
                    <td className="px-5 py-3 text-center">
                      {record.status === "pending" ? (
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0 text-success hover:bg-success/10"
                            disabled={updating === record.id}
                            onClick={() => handleStatusChange(record.id, "approved")}
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10"
                            disabled={updating === record.id}
                            onClick={() => handleStatusChange(record.id, "rejected")}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default LeaveTable;
