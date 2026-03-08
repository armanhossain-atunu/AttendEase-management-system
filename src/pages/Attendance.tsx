import DashboardLayout from "@/layouts/DashboardLayout";
import AttendanceTable from "@/components/AttendanceTable";
import AttendanceClock from "@/components/AttendanceClock";

const Attendance = () => {
  return (
    <DashboardLayout title="Attendance" subtitle="Track daily check-ins and check-outs.">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AttendanceTable />
        </div>
        <div>
          <AttendanceClock />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Attendance;
