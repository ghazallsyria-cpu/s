import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { getParentChildren } from "@/lib/api";
import { GraduationCap, Users, BookOpen } from "lucide-react";

export default function MyChildren() {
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
        <h1 className="font-heading text-2xl font-bold">أبنائي</h1>
        <p className="text-muted-foreground text-sm mt-1">متابعة بيانات أبنائك</p>
      </div>
      {(children as any[]).length === 0 && (
        <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>لا يوجد أبناء مربوطون بحسابك</p>
          <p className="text-xs mt-1">تواصل مع إدارة المدرسة لربط حسابك بأبنائك</p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {(children as any[]).map((link: any) => {
          const child = link.student;
          if (!child) return null;
          return (
            <div key={link.student_id} className="bg-card rounded-xl border p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-heading font-bold">{child.full_name}</h3>
                  <p className="text-xs text-muted-foreground">{child.national_id}</p>
                </div>
              </div>
              {child.classes && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen className="w-4 h-4" />
                  <span>الفصل: {child.classes.name} — {child.classes.grade} {child.classes.section}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
