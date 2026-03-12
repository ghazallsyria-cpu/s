import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { getParentChildren, getAttendanceByStudent } from "@/lib/api";
import { ClipboardCheck } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  "حاضر": "bg-success/10 text-success",
  "غائب": "bg-destructive/10 text-destructive",
  "متأخر": "bg-warning/10 text-warning",
};

function ChildAttendance({ studentId, studentName }: { studentId: string; studentName: string }) {
  const { data: records = [], isLoading } = useQuery({
    queryKey: ["child-attendance", studentId],
    queryFn: () => getAttendanceByStudent(studentId),
  });
  const total = (records as any[]).length;
  const present = (records as any[]).filter((r: any) => r.status === "حاضر").length;
  const rate = total > 0 ? Math.round((present / total) * 100) : null;

  return (
    <div className="bg-card rounded-xl border p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-bold">{studentName}</h3>
        {rate !== null && (
          <span className={`text-sm font-bold ${rate >= 75 ? "text-success" : "text-destructive"}`}>
            نسبة الحضور: {rate}%
          </span>
        )}
      </div>
      {isLoading && <p className="text-xs text-muted-foreground">جارٍ التحميل...</p>}
      {(records as any[]).length === 0 && !isLoading && <p className="text-xs text-muted-foreground text-center py-4">لا توجد سجلات حضور</p>}
      <div className="space-y-1 max-h-48 overflow-y-auto">
        {(records as any[]).slice(0, 30).map((r: any) => (
          <div key={r.id} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{new Date(r.date).toLocaleDateString("ar")}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[r.status] || "bg-accent"}`}>{r.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ChildrenAttendance() {
  const { user } = useAuth();
  const { data: children = [], isLoading } = useQuery({
    queryKey: ["parent-children", user?.id],
    queryFn: () => getParentChildren(user!.id),
    enabled: !!user,
  });

  if (isLoading) return <div className="text-center py-12 text-muted-foreground">جارٍ التحميل...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">حضور أبنائي</h1>
        <p className="text-muted-foreground text-sm mt-1">متابعة سجل حضور وغياب الأبناء</p>
      </div>
      {(children as any[]).length === 0 && (
        <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border">
          <ClipboardCheck className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>لا يوجد أبناء مربوطون بحسابك</p>
        </div>
      )}
      <div className="space-y-4">
        {(children as any[]).map((link: any) => (
          <ChildAttendance key={link.student_id} studentId={link.student_id} studentName={link.student?.full_name || ""} />
        ))}
      </div>
    </div>
  );
}
