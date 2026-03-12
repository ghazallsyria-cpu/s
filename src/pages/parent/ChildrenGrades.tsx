import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { getParentChildren, getGradesByStudent } from "@/lib/api";
import { GraduationCap } from "lucide-react";

const gradeLabel = (pct: number) => pct >= 90 ? "ممتاز" : pct >= 80 ? "جيد جداً" : pct >= 70 ? "جيد" : pct >= 60 ? "مقبول" : "ضعيف";
const gradeColor = (pct: number) => pct >= 90 ? "text-success" : pct >= 70 ? "text-primary" : pct >= 60 ? "text-warning" : "text-destructive";

function ChildGrades({ studentId, studentName }: { studentId: string; studentName: string }) {
  const { data: grades = [], isLoading } = useQuery({
    queryKey: ["child-grades", studentId],
    queryFn: () => getGradesByStudent(studentId),
  });
  const avg = (grades as any[]).length > 0
    ? ((grades as any[]).reduce((s: number, g: any) => s + (g.score / g.max_score) * 100, 0) / (grades as any[]).length).toFixed(1)
    : null;

  return (
    <div className="bg-card rounded-xl border p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-bold">{studentName}</h3>
        {avg && <span className={`text-sm font-bold ${gradeColor(Number(avg))}`}>{avg}% — {gradeLabel(Number(avg))}</span>}
      </div>
      {isLoading && <p className="text-xs text-muted-foreground">جارٍ التحميل...</p>}
      {(grades as any[]).length === 0 && !isLoading && <p className="text-xs text-muted-foreground text-center py-4">لا توجد درجات مسجلة</p>}
      <div className="space-y-2">
        {(grades as any[]).map((g: any) => {
          const pct = Math.round((g.score / g.max_score) * 100);
          return (
            <div key={g.id} className="flex items-center justify-between text-sm">
              <div>
                <span className="font-medium">{g.subjects?.name}</span>
                <span className="text-xs text-muted-foreground mr-2">{g.grade_type}</span>
              </div>
              <span className={`font-bold ${gradeColor(pct)}`}>{g.score}/{g.max_score} ({pct}%)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ChildrenGrades() {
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
        <h1 className="font-heading text-2xl font-bold">درجات أبنائي</h1>
        <p className="text-muted-foreground text-sm mt-1">متابعة درجات الأبناء في جميع المواد</p>
      </div>
      {(children as any[]).length === 0 && (
        <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border">
          <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>لا يوجد أبناء مربوطون بحسابك</p>
        </div>
      )}
      <div className="space-y-4">
        {(children as any[]).map((link: any) => (
          <ChildGrades key={link.student_id} studentId={link.student_id} studentName={link.student?.full_name || ""} />
        ))}
      </div>
    </div>
  );
}
