import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const leaveTypes = ["Sick Leave", "Casual Leave", "Annual Leave", "Emergency Leave"];

const LeaveRequestForm = () => {
  const { user } = useAuth();
  const [leaveType, setLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveType || !startDate || !endDate || !reason) {
      toast.error("Please fill in all fields");
      return;
    }
    if (!user) {
      toast.error("You must be logged in");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);

    setSubmitting(true);
    const { error } = await supabase.from("leave_requests").insert({
      user_id: user.id,
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      days,
      reason,
      status: "pending",
    });
    setSubmitting(false);

    if (error) {
      toast.error("Failed to submit leave request");
      return;
    }

    toast.success("Leave request submitted successfully!");
    setLeaveType("");
    setStartDate("");
    setEndDate("");
    setReason("");
  };

  return (
    <form onSubmit={handleSubmit} className="stat-card space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <CalendarPlus className="w-5 h-5 text-primary" />
        <h3 className="text-base font-semibold text-card-foreground">Apply for Leave</h3>
      </div>

      <div className="space-y-2">
        <Label className="text-sm">Leave Type</Label>
        <select
          value={leaveType}
          onChange={(e) => setLeaveType(e.target.value)}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Select type...</option>
          {leaveTypes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-sm">Start Date</Label>
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label className="text-sm">End Date</Label>
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm">Reason</Label>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Briefly describe your reason..."
          rows={3}
        />
      </div>

      <Button type="submit" disabled={submitting} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
        {submitting ? "Submitting..." : "Submit Request"}
      </Button>
    </form>
  );
};

export default LeaveRequestForm;
