import DashboardLayout from "@/layouts/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Users, Mail, Phone } from "lucide-react";

const employees = [
  { id: 1, name: "Sarah Johnson", role: "Frontend Developer", dept: "Engineering", email: "sarah@company.com", status: "active" },
  { id: 2, name: "Mike Chen", role: "Product Manager", dept: "Product", email: "mike@company.com", status: "active" },
  { id: 3, name: "Emily Davis", role: "UX Designer", dept: "Design", email: "emily@company.com", status: "on-leave" },
  { id: 4, name: "John Smith", role: "Backend Developer", dept: "Engineering", email: "john@company.com", status: "active" },
  { id: 5, name: "Lisa Wang", role: "HR Manager", dept: "Human Resources", email: "lisa@company.com", status: "active" },
  { id: 6, name: "Tom Brown", role: "DevOps Engineer", dept: "Engineering", email: "tom@company.com", status: "active" },
];

const Employees = () => {
  return (
    <DashboardLayout title="Employees" subtitle="Manage your team members.">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {employees.map((emp) => (
          <div key={emp.id} className="stat-card flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h4 className="font-semibold text-card-foreground text-sm truncate">{emp.name}</h4>
                <Badge
                  variant="outline"
                  className={`text-[10px] ${
                    emp.status === "active"
                      ? "bg-success/10 text-success border-success/20"
                      : "bg-warning/10 text-warning border-warning/20"
                  }`}
                >
                  {emp.status}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{emp.role} · {emp.dept}</p>
              <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
                <Mail className="w-3 h-3" />
                <span className="truncate">{emp.email}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default Employees;
