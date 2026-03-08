import { Badge } from "@/components/ui/badge";

interface LeaveRecord {
  id: number;
  employee: string;
  type: string;
  from: string;
  to: string;
  days: number;
  status: "approved" | "pending" | "rejected";
}

const leaveRecords: LeaveRecord[] = [
  { id: 1, employee: "Sarah Johnson", type: "Annual Leave", from: "Mar 10", to: "Mar 14", days: 5, status: "approved" },
  { id: 2, employee: "Mike Chen", type: "Sick Leave", from: "Mar 8", to: "Mar 9", days: 2, status: "pending" },
  { id: 3, employee: "Emily Davis", type: "Casual Leave", from: "Mar 12", to: "Mar 12", days: 1, status: "approved" },
  { id: 4, employee: "John Smith", type: "Emergency Leave", from: "Mar 7", to: "Mar 8", days: 2, status: "rejected" },
  { id: 5, employee: "Lisa Wang", type: "Annual Leave", from: "Mar 15", to: "Mar 20", days: 6, status: "pending" },
];

const statusStyles: Record<string, string> = {
  approved: "bg-success/10 text-success border-success/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
};

const LeaveTable = () => {
  return (
    <div className="stat-card overflow-hidden">
      <h3 className="text-base font-semibold text-card-foreground mb-4">Leave Requests</h3>
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">Employee</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Type</th>
              <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Duration</th>
              <th className="text-center px-3 py-2.5 font-medium text-muted-foreground">Days</th>
              <th className="text-center px-5 py-2.5 font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {leaveRecords.map((record) => (
              <tr key={record.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="px-5 py-3 font-medium text-card-foreground">{record.employee}</td>
                <td className="px-3 py-3 text-muted-foreground">{record.type}</td>
                <td className="px-3 py-3 text-muted-foreground font-mono text-xs">
                  {record.from} — {record.to}
                </td>
                <td className="px-3 py-3 text-center text-card-foreground">{record.days}</td>
                <td className="px-5 py-3 text-center">
                  <Badge variant="outline" className={`capitalize text-xs ${statusStyles[record.status]}`}>
                    {record.status}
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

export default LeaveTable;
