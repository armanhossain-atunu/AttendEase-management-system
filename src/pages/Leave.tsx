import DashboardLayout from "@/layouts/DashboardLayout";
import LeaveRequestForm from "@/components/LeaveRequestForm";
import LeaveTable from "@/components/LeaveTable";
import StatCard from "@/components/StatCard";
import { CalendarDays, CalendarCheck, CalendarX, Clock } from "lucide-react";

const Leave = () => {
  return (
    <DashboardLayout title="Leave Management" subtitle="Apply for leave and track requests.">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon={CalendarDays} title="Total Leave" value={20} variant="primary" subtitle="Annual quota" />
        <StatCard icon={CalendarCheck} title="Approved" value={8} variant="success" />
        <StatCard icon={Clock} title="Pending" value={2} variant="warning" />
        <StatCard icon={CalendarX} title="Remaining" value={10} variant="default" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LeaveTable />
        </div>
        <div>
          <LeaveRequestForm />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Leave;
