import { useQuery } from "@tanstack/react-query";
import { getSchoolSettings } from "@/lib/api";

// FIX #8: usePermissions hook - reads from school_settings and returns booleans
export function usePermissions() {
  const { data: settings = [] } = useQuery({
    queryKey: ["school-settings"],
    queryFn: getSchoolSettings,
    staleTime: 1000 * 60 * 5,
  });

  const settingsMap = Object.fromEntries(
    (settings as any[]).map((s: any) => [s.key, s.value])
  );

  return {
    teacherCanAddExams: settingsMap["teacher_can_add_exams"] !== "false",
    teacherCanAddLessons: settingsMap["teacher_can_add_lessons"] !== "false",
    teacherCanEditGrades: settingsMap["teacher_can_edit_grades"] !== "false",
    teacherCanViewReports: settingsMap["teacher_can_view_reports"] !== "false",
    studentCanTakeExams: settingsMap["student_can_take_exams"] !== "false",
    studentCanViewGrades: settingsMap["student_can_view_grades"] !== "false",
    parentCanViewGrades: settingsMap["parent_can_view_grades"] !== "false",
    parentCanViewAttendance: settingsMap["parent_can_view_attendance"] !== "false",
    parentCanSendMessages: settingsMap["parent_can_send_messages"] !== "false",
  };
}
