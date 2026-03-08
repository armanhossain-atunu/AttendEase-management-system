import { Badge } from "@/components/ui/badge";

interface AttendanceRecord {
  id: number;
  employee: string;
  date: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: "present" | "late" | "absent" | "half-day";
}

const records: AttendanceRecord[] = [
  { id: 1, employee: "Sarah Johnson", date: "Mar 8", checkIn: "09:02 AM", checkOut: "06:05 PM", hours: "9h 03m", status: "present" },
  { id: 2, employee: "Mike Chen", date: "Mar 8", checkIn: "09:35 AM", checkOut: "06:10 PM", hours: "8h 35m", status: "late" },
  { id: 3, employee: "Emily Davis", date: "Mar 8", checkIn: "—", checkOut: "—", hours: "—", status: "absent" },
  { id: 4, employee: "John Smith", date: "Mar 8", checkIn: "08:55 AM", checkOut: "01:00 PM", hours: "4h 05m", status: "half-day" },
  { id: 5, employee: "Lisa Wang", date: "Mar 8", checkIn: "08:58 AM", checkOut: "06:00 PM", hours: "9h 02m", status: "present" },
  { id: 6, employee: "Tom Brown", date: "Mar 8", checkIn: "09:00 AM", checkOut: "05:55 PM", hours: "8h 55m", status: "present" },
];

const statusStyles: Record<string, string> = {
  present: "bg-success/10 text-success border-success/20",
  late: "bg-warning/10 text-warning border-warning/20",
  absent: "bg-destructive/10 text-destructive border-destructive/20",
  "half-day": "bg-info/10 text-info border-info/20",
};

const AttendanceTable = () => {
  return (
    <div className="stat-card overflow-hidden">
      <h3 className="text-base font-semibold text-card-foreground mb-4">Today's Attendance</h3>
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">Employee</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Check In</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Check Out</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Hours</th>
              <th className="text-center px-5 py-2.5 font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="px-5 py-3 font-medium text-card-foreground">{r.employee}</td>
                <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{r.checkIn}</td>
                <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{r.checkOut}</td>
                <td className="px-3 py-3 font-mono text-xs text-card-foreground">{r.hours}</td>
                <td className="px-5 py-3 text-center">
                  <Badge variant="outline" className={`capitalize text-xs ${statusStyles[r.status]}`}>
                    {r.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceTable;
