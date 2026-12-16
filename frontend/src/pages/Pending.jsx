import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Clock, LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../auth/AuthContext";
import AuthSplash from "../auth/AuthSplash";

const ROLE_LABELS = {
  CEO: "Direktor",
  TEACHER: "O'qituvchi",
  STUDENT: "O'quvchi",
};

export default function PendingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, status, loading, refresh, logout } = useAuth();
  const [checking, setChecking] = useState(false);

  if (loading) return <AuthSplash />;

  if (!user && !location.state?.registered) return <Navigate to="/login" replace />;

  if (user && status !== "PENDING" && !location.state?.registered) {
    if (status === "ACTIVE") return <Navigate to="/dashboard" replace />;
    if (status === "REJECTED" || status === "BLOCKED") return <Navigate to="/unauthorized" replace />;
  }

  const message =
    location.state?.message ||
    "Ro'yxatdan o'tishingiz muvaffaqiyatli yakunlandi. Akkauntingiz administrator tomonidan tasdiqlanishini kuting.";

  const handleCheck = async () => {
    setChecking(true);
    try {
      const current = await refresh();
      if (current?.status === "ACTIVE") navigate("/dashboard", { replace: true });
      else if (current?.status === "REJECTED" || current?.status === "BLOCKED") navigate("/unauthorized", { replace: true });
    } finally {
      setChecking(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <AuthShell
      title="Akkauntingiz kutilmoqda"
      description="Ro'yxatdan o'tishingiz qabul qilindi. Tasdiqlashdan so'ng tizimga kirish huquqiy olasiz."
      footer={
        <div className="mt-6 flex flex-col gap-2 border-t border-tt-line pt-5 text-sm text-tt-muted sm:flex-row sm:items-center sm:justify-between">
          <span>Holat: PENDING — tasdiqlanishni kutmoqda</span>
          <button type="button" onClick={handleLogout} className="inline-flex items-center justify-center gap-1.5 font-semibold text-tt-blue hover:text-tt-blue-dark">
            <LogOut className="h-4 w-4" /> Chiqish
          </button>
        </div>
      }
    >
      <div className="mt-6 rounded-2xl border border-tt-line bg-tt-surface p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-tt-blue ring-1 ring-tt-line">
            <Clock className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-tt-ink">Tasdiqlashni kuting</p>
            <p className="mt-1 text-sm leading-relaxed text-tt-muted">{message}</p>
          </div>
        </div>

        {user && (
          <div className="mt-4 grid gap-2 rounded-xl bg-white p-3 text-sm ring-1 ring-tt-line">
            <div className="flex items-center justify-between gap-3">
              <span className="text-tt-muted">Foydalanuvchi</span>
              <span className="font-semibold text-tt-ink">{user.fullName}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-tt-muted">Rol</span>
              <span className="font-semibold text-tt-ink">{ROLE_LABELS[user.role] || user.role}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-tt-muted">Login</span>
              <span className="font-semibold text-tt-ink">@{user.username}</span>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleCheck}
            disabled={checking}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-tt-blue px-4 py-2.5 text-sm font-bold text-white hover:bg-tt-blue-dark disabled:opacity-70"
          >
            <RefreshCw className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} />
            Holatini tekshirish
          </button>
          <Link
            to="/login"
            className="inline-flex flex-1 items-center justify-center rounded-xl border border-tt-line bg-white px-4 py-2.5 text-sm font-bold text-tt-ink hover:bg-tt-surface"
          >
            Kirish sahifasiga
          </Link>
        </div>

        <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-tt-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-tt-muted" />
          <span>
            Tasdiqlash CEO tomonidan amalga oshirilgandan keyin avtomatik yangilanadi. Muammo bo'lsa boshqaruv bilan
            bog'laning.
          </span>
        </div>
      </div>
    </AuthShell>
  );
}