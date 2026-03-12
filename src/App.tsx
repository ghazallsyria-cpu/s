import { Component, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";

// Admin pages
import AdminDashboard from "@/pages/admin/AdminDashboard";
import Students from "@/pages/Students";
import Teachers from "@/pages/Teachers";
import ParentsPage from "@/pages/admin/ParentsPage";
import ClassesPage from "@/pages/admin/ClassesPage";
import Courses from "@/pages/Courses";
import Grades from "@/pages/Grades";
import Attendance from "@/pages/Attendance";
import SchedulePage from "@/pages/admin/SchedulePage";
import LessonsPage from "@/pages/admin/LessonsPage";
import ExamsPage from "@/pages/admin/ExamsPage";
import PermissionsPage from "@/pages/admin/PermissionsPage";
import Reports from "@/pages/Reports";
import Messages from "@/pages/Messages";
import Settings from "@/pages/Settings";

// Teacher pages
import TeacherDashboard from "@/pages/teacher/TeacherDashboard";
import MyClasses from "@/pages/teacher/MyClasses";
import TeacherLessons from "@/pages/teacher/TeacherLessons";
import TeacherExams from "@/pages/teacher/TeacherExams";
import TeacherSchedule from "@/pages/teacher/TeacherSchedule";

// Student pages
import StudentDashboard from "@/pages/student/StudentDashboard";
import MySchedule from "@/pages/student/MySchedule";
import MyLessons from "@/pages/student/MyLessons";
import MyExams from "@/pages/student/MyExams";
import MyGrades from "@/pages/student/MyGrades";
import MyAttendance from "@/pages/student/MyAttendance";

// Parent pages
import ParentDashboard from "@/pages/parent/ParentDashboard";
import MyChildren from "@/pages/parent/MyChildren";
import ChildrenGrades from "@/pages/parent/ChildrenGrades";
import ChildrenAttendance from "@/pages/parent/ChildrenAttendance";

// FIX #15: QueryClient with staleTime to reduce unnecessary refetches
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// FIX #17: Error Boundary
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: string }> {
  state = { hasError: false, error: "" };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center flex-col gap-4 text-center p-8" dir="rtl">
          <div className="text-4xl">⚠️</div>
          <h2 className="text-xl font-bold text-destructive">حدث خطأ غير متوقع</h2>
          <p className="text-sm text-muted-foreground max-w-sm">{this.state.error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm"
          >
            إعادة تحميل الصفحة
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  return <DashboardLayout>{children}</DashboardLayout>;
}

// FIX #14: RoleRoute - prevents unauthorized role access to pages
function RoleRoute({ roles, children }: { roles: string[]; children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RoleDashboard() {
  const { user } = useAuth();
  switch (user?.role) {
    case "teacher": return <TeacherDashboard />;
    case "student": return <StudentDashboard />;
    case "parent": return <ParentDashboard />;
    default: return <AdminDashboard />;
  }
}

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              {/* Dynamic dashboard - role-based */}
              <Route path="/" element={<ProtectedRoute><RoleDashboard /></ProtectedRoute>} />

              {/* Admin-only routes */}
              <Route path="/students" element={<ProtectedRoute><RoleRoute roles={["admin","teacher"]}><Students /></RoleRoute></ProtectedRoute>} />
              <Route path="/teachers" element={<ProtectedRoute><RoleRoute roles={["admin"]}><Teachers /></RoleRoute></ProtectedRoute>} />
              <Route path="/parents" element={<ProtectedRoute><RoleRoute roles={["admin"]}><ParentsPage /></RoleRoute></ProtectedRoute>} />
              <Route path="/classes" element={<ProtectedRoute><RoleRoute roles={["admin"]}><ClassesPage /></RoleRoute></ProtectedRoute>} />
              <Route path="/courses" element={<ProtectedRoute><RoleRoute roles={["admin"]}><Courses /></RoleRoute></ProtectedRoute>} />
              <Route path="/grades" element={<ProtectedRoute><RoleRoute roles={["admin","teacher"]}><Grades /></RoleRoute></ProtectedRoute>} />
              <Route path="/attendance" element={<ProtectedRoute><RoleRoute roles={["admin","teacher"]}><Attendance /></RoleRoute></ProtectedRoute>} />
              <Route path="/schedule" element={<ProtectedRoute><RoleRoute roles={["admin"]}><SchedulePage /></RoleRoute></ProtectedRoute>} />
              <Route path="/lessons" element={<ProtectedRoute><RoleRoute roles={["admin"]}><LessonsPage /></RoleRoute></ProtectedRoute>} />
              <Route path="/exams" element={<ProtectedRoute><RoleRoute roles={["admin"]}><ExamsPage /></RoleRoute></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><RoleRoute roles={["admin","teacher"]}><Reports /></RoleRoute></ProtectedRoute>} />
              <Route path="/permissions" element={<ProtectedRoute><RoleRoute roles={["admin"]}><PermissionsPage /></RoleRoute></ProtectedRoute>} />
              <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

              {/* Teacher routes */}
              <Route path="/my-classes" element={<ProtectedRoute><RoleRoute roles={["teacher"]}><MyClasses /></RoleRoute></ProtectedRoute>} />
              <Route path="/teacher-lessons" element={<ProtectedRoute><RoleRoute roles={["teacher"]}><TeacherLessons /></RoleRoute></ProtectedRoute>} />
              <Route path="/teacher-exams" element={<ProtectedRoute><RoleRoute roles={["teacher"]}><TeacherExams /></RoleRoute></ProtectedRoute>} />
              <Route path="/teacher-schedule" element={<ProtectedRoute><RoleRoute roles={["teacher","admin"]}><TeacherSchedule /></RoleRoute></ProtectedRoute>} />

              {/* Student routes */}
              <Route path="/my-schedule" element={<ProtectedRoute><RoleRoute roles={["student"]}><MySchedule /></RoleRoute></ProtectedRoute>} />
              <Route path="/my-lessons" element={<ProtectedRoute><RoleRoute roles={["student"]}><MyLessons /></RoleRoute></ProtectedRoute>} />
              <Route path="/my-exams" element={<ProtectedRoute><RoleRoute roles={["student"]}><MyExams /></RoleRoute></ProtectedRoute>} />
              <Route path="/my-grades" element={<ProtectedRoute><RoleRoute roles={["student"]}><MyGrades /></RoleRoute></ProtectedRoute>} />
              <Route path="/my-attendance" element={<ProtectedRoute><RoleRoute roles={["student"]}><MyAttendance /></RoleRoute></ProtectedRoute>} />

              {/* Parent routes */}
              <Route path="/my-children" element={<ProtectedRoute><RoleRoute roles={["parent"]}><MyChildren /></RoleRoute></ProtectedRoute>} />
              <Route path="/children-grades" element={<ProtectedRoute><RoleRoute roles={["parent"]}><ChildrenGrades /></RoleRoute></ProtectedRoute>} />
              <Route path="/children-attendance" element={<ProtectedRoute><RoleRoute roles={["parent"]}><ChildrenAttendance /></RoleRoute></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
