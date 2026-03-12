import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export type UserRole = "admin" | "teacher" | "student" | "parent";

export interface User {
  id: string;
  full_name: string;
  national_id: string;
  role: UserRole;
  class_id?: string;
  zoom_link?: string;
  notes?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (national_id: string, password: string) => Promise<{ error?: string }>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // FIX #1: loading state

  useEffect(() => {
    const stored = localStorage.getItem("school_user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Strip password_hash if stored in old sessions
        const { password_hash, ...safeUser } = parsed;
        setUser(safeUser);
      } catch {
        localStorage.removeItem("school_user");
      }
    }
    setLoading(false); // FIX #1: mark loading done after reading localStorage
  }, []);

  const login = async (national_id: string, password: string) => {
    const { data, error } = await supabase
      .from("users")
      .select("id, full_name, national_id, role, class_id, password_hash, zoom_link, notes")
      .eq("national_id", national_id)
      .single();
    if (error || !data) return { error: "الحساب غير موجود" };
    if (data.password_hash !== password) return { error: "كلمة المرور غير صحيحة" };

    // FIX #10: Never store password_hash in localStorage
    const { password_hash, ...safeData } = data;
    const userData: User = {
      id: safeData.id,
      full_name: safeData.full_name,
      national_id: safeData.national_id,
      role: safeData.role as UserRole,
      class_id: safeData.class_id ?? undefined,
      zoom_link: safeData.zoom_link ?? undefined,
      notes: safeData.notes ?? undefined,
    };
    setUser(userData);
    localStorage.setItem("school_user", JSON.stringify(userData));
    return {};
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("school_user");
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem("school_user", JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
