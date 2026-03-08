import { LogIn, LogOut, CalendarX, CalendarCheck } from "lucide-react";

const activities = [
  { id: 1, user: "Sarah Johnson", action: "Checked in", time: "09:02 AM", icon: LogIn, color: "text-success" },
  { id: 2, user: "Mike Chen", action: "Applied for leave", time: "08:55 AM", icon: CalendarX, color: "text-warning" },
  { id: 3, user: "Emily Davis", action: "Checked out", time: "06:01 PM", icon: LogOut, color: "text-destructive" },
  { id: 4, user: "John Smith", action: "Leave approved", time: "05:30 PM", icon: CalendarCheck, color: "text-primary" },
  { id: 5, user: "Lisa Wang", action: "Checked in", time: "08:58 AM", icon: LogIn, color: "text-success" },
];

const RecentActivity = () => {
  return (
    <div className="stat-card">
      <h3 className="text-base font-semibold text-card-foreground mb-4">Recent Activity</h3>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center gap-3 py-1.5">
            <div className={`w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0`}>
              <activity.icon className={`w-4 h-4 ${activity.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-card-foreground truncate">{activity.user}</p>
              <p className="text-xs text-muted-foreground">{activity.action}</p>
            </div>
            <span className="text-xs text-muted-foreground font-mono flex-shrink-0">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;
