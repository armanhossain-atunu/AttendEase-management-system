import DashboardLayout from "@/layouts/DashboardLayout";
import StatCard from "@/components/StatCard";
import AttendanceClock from "@/components/AttendanceClock";
import RecentActivity from "@/components/RecentActivity";
import AttendanceTable from "@/components/AttendanceTable";
import { Users, UserCheck, UserX, Clock } from "lucide-react";

const Index = () => {
  return (
    <DashboardLayout title="Dashboard" subtitle="Welcome back! Here's today's overview.">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Stats + Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={Users} title="Total Employees" value={48} variant="primary" trend={{ value: 4, positive: true }} />
            <StatCard icon={UserCheck} title="Present Today" value={42} variant="success" subtitle="87.5% attendance" />
            <StatCard icon={UserX} title="On Leave" value={4} variant="warning" />
            <StatCard icon={Clock} title="Late Today" value={2} variant="destructive" />
          </div>
          <AttendanceTable />
        </div>

        {/* Right: Clock + Activity */}
        <div className="space-y-6">
          <AttendanceClock />
          <RecentActivity />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Index;
