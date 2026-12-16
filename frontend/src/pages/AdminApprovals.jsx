import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { AlertCircle, Check, ChevronLeft, RefreshCw, ShieldCheck, X } from "lucide-react";
import TTLogo from "../components/TTLogo";
import { useAuth } from "../auth/AuthContext";
import AuthSplash from "../auth/AuthSplash";
import { authApi } from "../services/authApi";

const ROLE_LABELS = {
  CEO: "CEO",
  TEACHER: "O'qituvchi",
  STUDENT: "O'quvchi",
};

function initials(user) {
  return `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "?";
}

export default function AdminApprovalsPage() {
  const { user, loading } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  const load = useCallback(async () => {
    setLoadingUsers(true);
    setError("");
    try {
      const data = await authApi.adminUsers("PENDING");
      setUsers(data.users || []);
    } catch (err) {
      setError(err.data?.error || "Tasdiqlashlarni yuklashda xatolik yuz berdi.");
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "CEO" && user?.status === "ACTIVE") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      load();
    }
  }, [user?.role, user?.status, load]);

  if (loading) return <AuthSplash />;
  if (!user || user.role !== "CEO" || user.status !== "ACTIVE") return <Navigate to="/unauthorized" replace />;

  const handleAction = async (id, action) => {
    if (action === "reject" && !window.confirm("Foydalanuvchini rad etishni tasdiqlaysizmi?")) return;
    setActionId(id);
    setError("");
    try {
      if (action === "approve") await authApi.approveUser(id);
      else await authApi.rejectUser(id, "");
      await load();
    } catch (err) {
      setError(err.data?.error || "Amal bajarilmadi.");
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-tt-surface text-tt-ink">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-tt-line bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <TTLogo className="h-12 w-12" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-tt-muted">CEO paneli</p>
              <h1 className="text-xl font-black tracking-tight">Tasdiqlashlar</h1>
              <p className="mt-1 text-sm text-tt-muted">Kutilmoqda bo&apos;lgan foydalanuvchilarni tasdiqlang yoki rad etingsiz.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={load}
              className="inline-flex items-center gap-2 rounded-xl border border-tt-line bg-white px-3 py-2 text-sm font-semibold text-tt-ink hover:bg-tt-surface"
            >
              <RefreshCw className="h-4 w-4" /> Yangilash
            </button>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-tt-blue px-3 py-2 text-sm font-semibold text-white hover:bg-tt-blue-dark"
            >
              <ChevronLeft className="h-4 w-4" /> Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-[#FEF3F2] px-3 py-2.5 text-sm font-medium text-[#B42318] ring-1 ring-[#FECDCB]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-tt-line bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-tt-blue" />
            <h2 className="text-base font-bold">Kutilmoqda bo&apos;lgan hisoblar</h2>
            <span className="ml-auto rounded-full bg-tt-surface px-2 py-0.5 text-xs font-semibold text-tt-muted">
              {users.length}
            </span>
          </div>

          {loadingUsers ? (
            <div className="mt-4 flex items-center gap-2 text-sm text-tt-muted">
              <RefreshCw className="h-4 w-4 animate-spin" /> Yuklanmoqda...
            </div>
          ) : users.length === 0 ? (
            <div className="mt-4 rounded-xl bg-tt-surface p-6 text-center text-sm text-tt-muted">
              Kutilmoqda bo&apos;lgan hisob yo&apos;q. Barcha arovular hal etildi.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {users.map((item) => (
                <div key={item.id} className="rounded-xl border border-tt-line p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-tt-blue text-sm font-black text-white">
                        {initials(item)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-bold text-tt-ink">{item.fullName}</p>
                          <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-tt-muted">
                            {ROLE_LABELS[item.role] || item.role}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-tt-muted">
                          @{item.username} · {item.phone}
                          {item.email ? ` · ${item.email}` : ""}
                        </p>
                        <p className="mt-1 text-xs text-tt-muted">
                          {item.profile?.specialty ? `Mutaxassislik: ${item.profile.specialty}. ` : ""}
                          {item.profile?.birthDate ? `Tug'ilgan sana: ${item.profile.birthDate}. ` : ""}
                          Ro'yxat: {new Date(item.createdAt).toLocaleDateString("uz-UZ")}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => handleAction(item.id, "approve")}
                        disabled={actionId === item.id}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-3 py-2 text-xs font-bold text-white hover:bg-[#166534] disabled:opacity-60"
                      >
                        {actionId === item.id ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                        Tasdiqlash
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(item.id, "reject")}
                        disabled={actionId === item.id}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#FECDCB] bg-white px-3 py-2 text-xs font-bold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" /> Rad etish
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}