import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, ShieldAlert } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../auth/AuthContext";
import AuthSplash from "../auth/AuthSplash";

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();

  if (loading) return <AuthSplash />;

  const rejected = user?.status === "REJECTED";
  const blocked = user?.status === "BLOCKED";

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <AuthShell
      title={rejected || blocked ? "Kirish mumkin emas" : "Ruxsat yo'q"}
      description={
        rejected
          ? "Akkauntingiz administrator tomonidan rad etilgan."
          : blocked
            ? "Akkauntingiz bloklangan. Boshqaruv bilan bog'laning."
            : "Bu sahifaga sizning huquqingiz yo'q."
      }
      footer={
        <div className="mt-6 flex flex-col gap-2 border-t border-tt-line pt-5 text-sm sm:flex-row sm:items-center sm:justify-between">
          <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-tt-blue hover:text-tt-blue-dark">
            <ArrowLeft className="h-4 w-4" /> Kirishga qaytish
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 font-semibold text-tt-muted hover:text-tt-ink"
          >
            <LogOut className="h-4 w-4" /> Chiqish
          </button>
        </div>
      }
    >
      <div className="mt-6 rounded-2xl border border-tt-line bg-tt-surface p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#B42318] ring-1 ring-tt-line">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-tt-ink">Hisob hali kirishga yo'q bo'lmagan</p>
            <p className="mt-1 text-sm leading-relaxed text-tt-muted">
              {rejected
                ? "Ro'yxatdan o'tish uchun siz rad etildib qolgan. Qayta urinish uchun boshqaruv bilan bog'laning."
                : blocked
                  ? "Hisobingiz bloklangan. Boshqaruv tomonidan aniqlangan muammo halit qilingan."
                  : "Bu sahifaga foydalanuvchi roli bo'yicha ruxsat yo'q. Tegishli sahifaga o'ting."}
            </p>
          </div>
        </div>
        {user && (
          <div className="mt-4 grid gap-2 rounded-xl bg-white p-3 text-sm ring-1 ring-tt-line">
            <div className="flex items-center justify-between gap-3">
              <span className="text-tt-muted">Foydalanuvchi</span>
              <span className="font-semibold text-tt-ink">{user.fullName}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-tt-muted">Holat</span>
              <span className="font-semibold text-tt-ink">{user.status}</span>
            </div>
          </div>
        )}
      </div>
    </AuthShell>
  );
}