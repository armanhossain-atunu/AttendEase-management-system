import { useState, useEffect } from "react";
import { Clock, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const AttendanceClock = () => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<Date | null>(null);
  const [attendanceId, setAttendanceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Check if already checked in today
  useEffect(() => {
    if (!user) return;
    const checkToday = async () => {
      const today = new Date().toISOString().split("T")[0];
      const { data } = await supabase
        .from("attendance")
        .select("id, check_in, check_out")
        .eq("user_id", user.id)
        .eq("date", today)
        .maybeSingle();

      if (data && data.check_in && !data.check_out) {
        setCheckedIn(true);
        setCheckInTime(new Date(data.check_in));
        setAttendanceId(data.id);
      }
      setLoading(false);
    };
    checkToday();
  }, [user]);

  const handleToggle = async () => {
    if (!user) return;

    if (!checkedIn) {
      // Check in
      const now = new Date();
      const { data, error } = await supabase
        .from("attendance")
        .insert({
          user_id: user.id,
          date: now.toISOString().split("T")[0],
          check_in: now.toISOString(),
          status: "present",
        })
        .select("id")
        .single();

      if (error) {
        toast.error("Failed to check in");
        return;
      }
      setCheckInTime(now);
      setCheckedIn(true);
      setAttendanceId(data.id);
      toast.success("Checked in successfully!");
    } else {
      // Check out
      if (!attendanceId) return;
      const { error } = await supabase
        .from("attendance")
        .update({ check_out: new Date().toISOString() })
        .eq("id", attendanceId);

      if (error) {
        toast.error("Failed to check out");
        return;
      }
      setCheckedIn(false);
      setCheckInTime(null);
      setAttendanceId(null);
      toast.success("Checked out successfully!");
    }
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const getElapsed = () => {
    if (!checkInTime) return "00:00:00";
    const diff = Math.floor((currentTime.getTime() - checkInTime.getTime()) / 1000);
    const h = String(Math.floor(diff / 3600)).padStart(2, "0");
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
    const s = String(diff % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  if (loading) {
    return (
      <div className="stat-card flex justify-center py-8">
        <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="stat-card text-center space-y-4">
      <div className="flex items-center justify-center gap-2 text-muted-foreground">
        <Clock className="w-4 h-4" />
        <span className="text-sm font-medium">{formatDate(currentTime)}</span>
      </div>
      <p className="text-4xl font-bold tracking-tight font-mono text-card-foreground">
        {formatTime(currentTime)}
      </p>
      {checkedIn && (
        <div className="bg-accent/50 rounded-lg px-4 py-2 inline-block">
          <p className="text-xs text-muted-foreground">Working for</p>
          <p className="text-lg font-semibold font-mono text-primary">{getElapsed()}</p>
        </div>
      )}
      <Button
        onClick={handleToggle}
        size="lg"
        className={`w-full gap-2 font-semibold ${
          checkedIn
            ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        }`}
      >
        {checkedIn ? <LogOut className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
        {checkedIn ? "Check Out" : "Check In"}
      </Button>
      {checkInTime && (
        <p className="text-xs text-muted-foreground">
          Checked in at {formatTime(checkInTime)}
        </p>
      )}
    </div>
  );
};

export default AttendanceClock;
