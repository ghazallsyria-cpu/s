// FIX #18: Input validation utilities

export const validateNationalId = (id: string): string | null => {
  if (!id) return "الرقم المدني مطلوب";
  if (!/^\d{10}$/.test(id)) return "الرقم المدني يجب أن يكون 10 أرقام";
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password || password.length < 6) return "كلمة المرور يجب أن تكون 6 أحرف على الأقل";
  return null;
};

export const validateScore = (score: number | string, max: number): string | null => {
  const n = Number(score);
  if (isNaN(n)) return "يجب إدخال رقم صحيح";
  if (n < 0) return "الدرجة لا يمكن أن تكون سالبة";
  if (n > max) return `الدرجة لا يمكن أن تتجاوز ${max}`;
  return null;
};

export const validateZoomLink = (url: string): string | null => {
  if (!url) return null; // optional field
  if (!url.startsWith("https://") && !url.startsWith("http://")) return "الرابط يجب أن يبدأ بـ https://";
  return null;
};

export const validateRequired = (value: string, fieldName: string): string | null => {
  if (!value || value.trim() === "") return `${fieldName} مطلوب`;
  return null;
};

export const validateExamMarks = (total: number, pass: number): string | null => {
  if (total <= 0) return "الدرجة الكلية يجب أن تكون أكبر من 0";
  if (pass <= 0) return "درجة النجاح يجب أن تكون أكبر من 0";
  if (pass > total) return "درجة النجاح لا يمكن أن تتجاوز الدرجة الكلية";
  return null;
};
