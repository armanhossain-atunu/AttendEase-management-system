import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  ArrowLeft, User, Mail, Phone, GraduationCap, DollarSign,
  CalendarDays, Clock, Upload, Camera,
} from "lucide-react";

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  department: string | null;
  role: string | null;
  avatar_url: string | null;
  education: string | null;
  contact_number: string | null;
  salary: number | null;
  id_photo_url: string | null;
}

interface AttendanceRecord {
  id: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: string;
}

interface LeaveRecord {
  id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  days: number;
  status: string;
}

const statusStyles: Record<string, string> = {
  approved: "bg-success/10 text-success border-success/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
  present: "bg-success/10 text-success border-success/20",
  absent: "bg-destructive/10 text-destructive border-destructive/20",
};

const capitalize = (str: string) =>
  str.replace(/\b\w/g, (c) => c.toUpperCase());

const roleOptions = ["Employee", "Manager", "HR", "Developer", "Designer", "Accountant"];

const EmployeeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    full_name: "",
    role: "",
    department: "",
    education: "",
    contact_number: "",
    salary: "",
  });

  const isOwnProfile = user?.id === id;
  const canEdit = isAdmin || isOwnProfile;

  useEffect(() => {
    if (!id) return;
    fetchAll();
  }, [id]);

  const fetchAll = async () => {
    setLoading(true);
    const [profileRes, attendanceRes, leaveRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", id!).single(),
      supabase.from("attendance").select("id, date, check_in, check_out, status").eq("user_id", id!).order("date", { ascending: false }).limit(50),
      supabase.from("leave_requests").select("id, leave_type, start_date, end_date, days, status").eq("user_id", id!).order("created_at", { ascending: false }).limit(50),
    ]);

    if (profileRes.data) {
      const p = profileRes.data as Profile;
      setProfile(p);
      setEditForm({
        full_name: p.full_name || "",
        role: p.role || "",
        department: p.department || "",
        education: p.education || "",
        contact_number: p.contact_number || "",
        salary: p.salary?.toString() || "",
      });
    }
    if (attendanceRes.data) setAttendance(attendanceRes.data as AttendanceRecord[]);
    if (leaveRes.data) setLeaves(leaveRes.data as LeaveRecord[]);
    setLoading(false);
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    setUploading(true);

    const ext = file.name.split(".").pop();
    const path = `${id}/id-photo.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("id-photos")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      toast.error("Failed to upload photo");
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("id-photos").getPublicUrl(path);
    const publicUrl = urlData.publicUrl + `?t=${Date.now()}`;

    await supabase.from("profiles").update({ id_photo_url: publicUrl } as any).eq("id", id);
    setProfile((prev) => prev ? { ...prev, id_photo_url: publicUrl } : prev);
    toast.success("ID photo uploaded");
    setUploading(false);
  };

  const handleSaveProfile = async () => {
    if (!id) return;
    const capitalizedName = capitalize(editForm.full_name.trim());
    const updateData: Record<string, any> = {
      education: editForm.education || null,
      contact_number: editForm.contact_number || null,
    };
    if (isAdmin) {
      updateData.full_name = capitalizedName || null;
      updateData.role = editForm.role || null;
      updateData.department = editForm.department || null;
      updateData.salary = editForm.salary ? parseFloat(editForm.salary) : null;
    }
    const { error } = await supabase.from("profiles").update(updateData as any).eq("id", id);

    if (error) {
      toast.error("Failed to update profile");
      console.error("Profile update error:", error);
    } else {
      toast.success("Profile updated");
      setProfile((prev) => prev ? { ...prev, ...updateData, full_name: capitalizedName || prev.full_name } : prev);
      setEditing(false);
    }
  };

  const formatTime = (ts: string | null) => {
    if (!ts) return "—";
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  if (loading) {
    return (
      <DashboardLayout title="Employee Profile" subtitle="Loading...">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!profile) {
    return (
      <DashboardLayout title="Employee Profile" subtitle="Not found">
        <p className="text-muted-foreground text-center py-20">Employee not found.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Employee Profile" subtitle={profile.full_name || "Unnamed"}>
      <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </Button>

      {/* Profile Header */}
      <div className="stat-card mb-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* ID Photo */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-32 h-40 rounded-lg bg-muted border border-border overflow-hidden flex items-center justify-center relative group">
              {profile.id_photo_url ? (
                <img src={profile.id_photo_url} alt="ID Photo" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-8 h-8 text-muted-foreground/40" />
              )}
              {canEdit && (
                <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                  <Upload className="w-5 h-5 text-white" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleUploadPhoto} disabled={uploading} />
                </label>
              )}
            </div>
            {uploading && <span className="text-xs text-muted-foreground">Uploading...</span>}
          </div>

          {/* Info */}
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-bold text-card-foreground">{capitalize(profile.full_name || "Unnamed")}</h2>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                {profile.role || "Employee"}
              </Badge>
              {profile.department && (
                <Badge variant="outline" className="text-xs">{profile.department}</Badge>
              )}
              {isOwnProfile && (
                <Badge variant="outline" className="text-xs bg-accent text-accent-foreground">You</Badge>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4" /> {profile.email || "—"}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4" /> {profile.contact_number || "—"}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <GraduationCap className="w-4 h-4" /> {profile.education || "—"}
              </div>
              {(isAdmin || isOwnProfile) && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="w-4 h-4" /> {profile.salary ? `৳${profile.salary.toLocaleString()}` : "—"}
                </div>
              )}
            </div>

            {canEdit && !editing && (
              <Button variant="outline" size="sm" className="mt-2" onClick={() => setEditing(true)}>
                Edit Details
              </Button>
            )}

            {editing && (
              <div className="mt-3 space-y-3 p-4 rounded-lg bg-muted/50 border border-border">
                {isAdmin && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Full Name</Label>
                      <Input
                        value={editForm.full_name}
                        onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                        onBlur={(e) => setEditForm({ ...editForm, full_name: capitalize(e.target.value.trim()) })}
                        placeholder="Employee name"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Role</Label>
                      <select
                        value={editForm.role}
                        onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        <option value="">Select role...</option>
                        {roleOptions.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Department</Label>
                      <Input
                        value={editForm.department}
                        onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                        placeholder="e.g. Engineering"
                      />
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Education</Label>
                    <Input value={editForm.education} onChange={(e) => setEditForm({ ...editForm, education: e.target.value })} placeholder="e.g. BSc in CSE" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Contact Number</Label>
                    <Input value={editForm.contact_number} onChange={(e) => setEditForm({ ...editForm, contact_number: e.target.value })} placeholder="+880..." />
                  </div>
                  {isAdmin && (
                    <div className="space-y-1">
                      <Label className="text-xs">Salary</Label>
                      <Input type="number" value={editForm.salary} onChange={(e) => setEditForm({ ...editForm, salary: e.target.value })} placeholder="Amount" />
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveProfile}>Save</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs: Attendance & Leave */}
      <Tabs defaultValue="attendance" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="attendance" className="gap-1.5">
            <Clock className="w-4 h-4" /> Attendance
          </TabsTrigger>
          <TabsTrigger value="leave" className="gap-1.5">
            <CalendarDays className="w-4 h-4" /> Leave Requests
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
          <div className="stat-card overflow-hidden">
            {attendance.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No attendance records found.</p>
            ) : (
              <div className="overflow-x-auto -mx-5">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">Date</th>
                      <th className="text-center px-3 py-2.5 font-medium text-muted-foreground">Check In</th>
                      <th className="text-center px-3 py-2.5 font-medium text-muted-foreground">Check Out</th>
                      <th className="text-center px-5 py-2.5 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map((rec) => (
                      <tr key={rec.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-3 font-mono text-xs text-card-foreground">{rec.date}</td>
                        <td className="px-3 py-3 text-center text-muted-foreground">{formatTime(rec.check_in)}</td>
                        <td className="px-3 py-3 text-center text-muted-foreground">{formatTime(rec.check_out)}</td>
                        <td className="px-5 py-3 text-center">
                          <Badge variant="outline" className={`capitalize text-xs ${statusStyles[rec.status] || ""}`}>
                            {rec.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="leave">
          <div className="stat-card overflow-hidden">
            {leaves.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No leave requests found.</p>
            ) : (
              <div className="overflow-x-auto -mx-5">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-5 py-2.5 font-medium text-muted-foreground">Type</th>
                      <th className="text-left px-3 py-2.5 font-medium text-muted-foreground">Duration</th>
                      <th className="text-center px-3 py-2.5 font-medium text-muted-foreground">Days</th>
                      <th className="text-center px-5 py-2.5 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.map((rec) => (
                      <tr key={rec.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-3 text-card-foreground">{rec.leave_type}</td>
                        <td className="px-3 py-3 text-muted-foreground font-mono text-xs">
                          {rec.start_date} — {rec.end_date}
                        </td>
                        <td className="px-3 py-3 text-center text-card-foreground">{rec.days}</td>
                        <td className="px-5 py-3 text-center">
                          <Badge variant="outline" className={`capitalize text-xs ${statusStyles[rec.status] || ""}`}>
                            {rec.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
};

export default EmployeeDetail;
