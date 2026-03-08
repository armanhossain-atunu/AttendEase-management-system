import { useState, useEffect } from "react";
import { Clock, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const AttendanceClock = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<Date | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleToggle = () => {
    if (!checkedIn) {
      setCheckInTime(new Date());
      setCheckedIn(true);
    } else {
      setCheckedIn(false);
      setCheckInTime(null);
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
