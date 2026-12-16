import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import AuthShell from "../components/AuthShell";
import AuthField from "../components/AuthField";
import { authApi } from "../services/authApi";

const inputClass =
  "w-full rounded-xl border border-tt-line bg-white px-3 py-2.5 text-sm text-tt-ink placeholder:text-[#94A3B8] focus:border-tt-blue focus:outline-none focus:ring-2 focus:ring-tt-blue/20";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setError("");

    const next = {};
    if (password.length < 8) next.password = "Parol kamida 8 belgi bo'lishi kerak.";
    if (password !== confirmation) next.confirmation = "Parol va tasdiqlash bir xil bo'lishi kerak.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      const data = await authApi.resetPassword(token, password, confirmation);
      setSuccess(data.message || "Parol yangilangan.");
    } catch (err) {
      setError(err.data?.error || "Parol tiklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthShell
        title="Havola topilmadi"
        description="Parol tiklash havolasi yaroq emas yoki muddati o'tgan bo'lishi mumkin."
        footer={
          <div className="mt-6 border-t border-tt-line pt-5 text-center text-sm text-tt-muted">
            <Link className="font-semibold text-tt-blue hover:text-tt-blue-dark" to="/forgot-password">
              Yangi tiklash so'rovini yubor
            </Link>
          </div>
        }
      >
        <div className="mt-6 rounded-2xl border border-tt-line bg-tt-surface p-5 text-sm leading-relaxed text-tt-muted">
          Tiklash havolasini emaildan ko&apos;ring. Havola yo&apos;qolmagan bo&apos;lsa, yangi so&apos;rov yuboring.
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Yangi parol"
      description="Yangi parolni kiriting. Kamida 8 belgi bo'lishi kerak."
      footer={
        <div className="mt-6 border-t border-tt-line pt-5 text-center text-sm text-tt-muted">
          <Link className="font-semibold text-tt-blue hover:text-tt-blue-dark" to="/login">
            Kirish sahifasiga o't
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl bg-[#FEF3F2] px-3 py-2.5 text-sm font-medium text-[#B42318] ring-1 ring-[#FECDCB]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="rounded-2xl border border-[#ABEFC7] bg-[#ECFDF3] p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#027A48]" />
              <div>
                <p className="text-sm font-bold text-[#027A48]">Parol yangilandi</p>
                <p className="mt-1 text-sm leading-relaxed text-[#05603A]">{success}</p>
              </div>
            </div>
            <Link className="mt-4 inline-flex font-semibold text-[#027A48] hover:underline" to="/login">
              Kirish sahifasiga o't
            </Link>
          </div>
        ) : (
          <>
            <AuthField id="reset-password" label="Yangi parol" error={errors.password} hint="Kamida 8 belgi">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tt-muted" />
                <input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  className={`${inputClass} pl-9 pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-tt-muted hover:bg-tt-surface"
                  aria-label="Parolni ko'rsat/yashir"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </AuthField>

            <AuthField id="reset-password-confirmation" label="Parolni tasdiqlash" error={errors.confirmation}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tt-muted" />
                <input
                  id="reset-password-confirmation"
                  type={showPassword ? "text" : "password"}
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  autoComplete="new-password"
                  className={`${inputClass} pl-9 pr-3`}
                />
              </div>
            </AuthField>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-tt-blue px-4 py-2.5 text-sm font-bold text-white hover:bg-tt-blue-dark disabled:opacity-70"
            >
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Saqlanmoqda...</> : "Parolni yangilash"}
            </button>
          </>
        )}
      </form>
    </AuthShell>
  );
}