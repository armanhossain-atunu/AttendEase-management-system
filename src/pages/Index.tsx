import DashboardLayout from "@/layouts/DashboardLayout";
import StatCard from "@/components/StatCard";
import AttendanceClock from "@/components/AttendanceClock";
import RecentActivity from "@/components/RecentActivity";
import AttendanceTable from "@/components/AttendanceTable";
import { useAuth } from "@/hooks/useAuth";
import { Users, UserCheck, UserX, Clock, CalendarDays, CheckCircle } from "lucide-react";

const AdminDashboard = () => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div className="lg:col-span-2 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} title="Total Employees" value={48} variant="primary" trend={{ value: 4, positive: true }} />
        <StatCard icon={UserCheck} title="Present Today" value={42} variant="success" subtitle="87.5% attendance" />
        <StatCard icon={UserX} title="On Leave" value={4} variant="warning" />
        <StatCard icon={Clock} title="Late Today" value={2} variant="destructive" />
      </div>
      <AttendanceTable />
    </div>
    <div className="space-y-6">
      <RecentActivity />
    </div>
  </div>
);

const UserDashboard = () => {
  const { user } = useAuth();
  const displayName = user?.user_metadata?.full_name || user?.email || "User";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="stat-card">
          <h3 className="text-lg font-semibold text-card-foreground">
            Welcome, {displayName}!
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Track your attendance and manage your leave requests from here.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard icon={CheckCircle} title="Days Present" value={22} variant="success" subtitle="This month" />
          <StatCard icon={CalendarDays} title="Leave Balance" value={12} variant="primary" subtitle="Days remaining" />
          <StatCard icon={Clock} title="Avg Hours/Day" value="8h 15m" variant="default" />
        </div>
      </div>
      <div className="space-y-6">
        <AttendanceClock />
      </div>
    </div>
  );
};

const Index = () => {
  const { isAdmin } = useAuth();

  return (
    <DashboardLayout
      title={isAdmin ? "Admin Dashboard" : "My Dashboard"}
      subtitle={isAdmin ? "Overview of all employees and attendance." : "Your personal attendance overview."}
    >
      {isAdmin ? <AdminDashboard /> : <UserDashboard />}
    </DashboardLayout>
  );
};

export default Index;
