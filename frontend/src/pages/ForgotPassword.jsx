import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import AuthShell from "../components/AuthShell";
import AuthField from "../components/AuthField";
import { authApi } from "../services/authApi";

const inputClass =
  "w-full rounded-xl border border-tt-line bg-white px-3 py-2.5 text-sm text-tt-ink placeholder:text-[#94A3B8] focus:border-tt-blue focus:outline-none focus:ring-2 focus:ring-tt-blue/20";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!identifier.trim()) {
      setError("Login, email yoki telefon raqam kiriting.");
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.forgotPassword(identifier.trim());
      setSent(true);
      if (data.devResetToken && import.meta.env.DEV) setDevToken(data.devResetToken);
    } catch (err) {
      setError(err.data?.error || "Sorov yuborilmadi. Keyinroq uriningsiz.");
    } finally {
      setLoading(false);
    }
  };

  const resetLink = devToken ? `${window.location.origin}/reset-password?token=${encodeURIComponent(devToken)}` : "";

  return (
    <AuthShell
      title="Parolni tiklash"
      description="Login, email yoki telefon raqamingizni kiriting. Hisob topilsa, parol tiklash havolasi yuboriladi."
      footer={
        <div className="mt-6 border-t border-tt-line pt-5 text-center text-sm text-tt-muted">
          <Link className="inline-flex items-center gap-1.5 font-semibold text-tt-blue hover:text-tt-blue-dark" to="/login">
            <ArrowLeft className="h-4 w-4" /> Kirishga qaytish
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

        {sent ? (
          <div className="rounded-2xl border border-[#ABEFC7] bg-[#ECFDF3] p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#027A48]" />
              <div>
                <p className="text-sm font-bold text-[#027A48]">Sorov yuborildi</p>
                <p className="mt-1 text-sm leading-relaxed text-[#05603A]">
                  Agar bunday hisob mavjud bo&apos;lsa, parol tiklash havolasi yuborildi. Havolaning muddati 30
                  daqiqa.
                </p>
              </div>
            </div>

            {import.meta.env.DEV && devToken && (
              <details className="mt-3 rounded-xl bg-white p-3 text-xs ring-1 ring-tt-line">
                <summary className="cursor-pointer font-semibold text-tt-ink">Development reset havolasi</summary>
                <p className="mt-2 break-all text-tt-muted">{resetLink}</p>
              </details>
            )}

            <Link className="mt-4 inline-flex font-semibold text-[#027A48] hover:underline" to="/login">
              Kirish sahifasiga o't
            </Link>
          </div>
        ) : (
          <AuthField id="forgot-identifier" label="Login, email yoki telefon" error={error ? undefined : undefined}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tt-muted" />
              <input
                id="forgot-identifier"
                type="text"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                autoComplete="username"
                placeholder="Login yoki email"
                className={`${inputClass} pl-9`}
              />
            </div>
          </AuthField>
        )}

        {!sent && (
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-tt-blue px-4 py-2.5 text-sm font-bold text-white hover:bg-tt-blue-dark disabled:opacity-70"
          >
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Yuborilmoqda...</> : "Tiklash havolasini yubor"}
          </button>
        )}
      </form>
    </AuthShell>
  );
}