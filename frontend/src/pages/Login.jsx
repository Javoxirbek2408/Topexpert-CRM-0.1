import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, User } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import AuthSplash from "../auth/AuthSplash";
import logo from "../assets/tt-logo.jpg";

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, status, loading, login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <AuthSplash />;
  if (user) {
    return <Navigate to={status === "ACTIVE" ? "/dashboard" : "/unauthorized"} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setFormError("");

    const nextErrors = {};
    if (!identifier.trim()) nextErrors.identifier = "Login yoki username kiriting.";
    if (!password) nextErrors.password = "Parol kiriting.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const data = await login({ login: identifier.trim(), password, remember });
      const nextStatus = data.user?.status;
      const target = nextStatus === "ACTIVE" ? "/dashboard" : "/unauthorized";
      navigate(target, { replace: true });
    } catch (error) {
      const code = error.data?.code;
      if (code === "PENDING") {
        setFormError("Akkauntingiz hali tasdiqlanmagan. Administratorga murojaat qiling.");
      } else if (code === "REJECTED") {
        setFormError("Akkauntingiz rad etilgan. Boshqaruv bilan bog'laning.");
      } else if (code === "BLOCKED") {
        setFormError("Akkauntingiz bloklangan. Boshqaruv bilan bog'laning.");
      } else if (error.status === 429) {
        setFormError("Ko'p urinish. Keyin sinab ko'ring.");
      } else {
        setFormError("Login yoki parol noto'g'ri.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#1D4E9E] via-[#3269DB] to-[#6F9BEF] flex items-center justify-center p-4 sm:p-6">
      <style>{`
        @keyframes loginFade {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .login-fade {
          animation: loginFade 0.6s ease-out both;
        }
        .login-panel input:focus,
        .login-panel input:focus-visible {
          outline: none !important;
        }
      `}</style>

      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full border border-white/20" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5" />

      <div className="login-fade relative w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.35)] lg:rounded-[2.25rem]">
        <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]">
          <aside className="relative isolate overflow-hidden bg-[#3269DB] px-6 py-8 text-white sm:px-10 sm:py-12 lg:flex lg:min-h-[680px] lg:flex-col lg:justify-between lg:p-14">
            <div className="pointer-events-none absolute -right-20 -top-20 hidden h-72 w-72 rounded-full bg-white/10 lg:block" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 hidden h-80 w-80 rounded-full border border-white/20 lg:block" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 hidden h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 animate-pulse [animation-duration:6s] lg:block" />

            <svg
              className="pointer-events-none absolute right-0 top-1/2 h-[120%] w-20 -translate-y-1/2"
              viewBox="0 0 100 1000"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 0 C160 250 160 750 0 1000"
                fill="none"
                stroke="white"
                strokeWidth="18"
              />
            </svg>

            <div className="relative z-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-white/70">WELCOME</p>
              <h1 className="mt-4 text-3xl font-black leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.65rem]">
                TASHKENT TOPEXPERT
                <br />
                TECHNIKUM
              </h1>
              <p className="mt-4 text-base font-semibold sm:text-lg">
                Ta&apos;lim va kelajak sari birgalikda!
              </p>
            </div>

            <div className="relative z-10 mt-10 flex items-center gap-3 lg:mt-auto lg:pt-16">
              <div className="rounded-2xl bg-white p-2 shadow-xl">
                <img
                  src={logo}
                  alt="Tashkent Topexpert Technikum"
                  className="h-14 w-14 rounded-xl object-cover"
                />
              </div>
              <div className="text-xs leading-relaxed text-white/80">
                Tashkent Topexpert Technikum
                <br />
                Ta'lim va boshqaruv platformasi
              </div>
            </div>
          </aside>

          <div className="login-panel flex items-center justify-center bg-white px-6 py-8 sm:px-10 sm:py-12 lg:p-14">
            <div className="w-full max-w-md">
              <h2 className="text-3xl font-black tracking-tight text-[#172033] sm:text-4xl">Sign in</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Tizimga kirish uchun login va parolingizni kiriting.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl bg-[#FEF3F2] px-3 py-2.5 text-sm font-medium text-[#B42318] ring-1 ring-[#FECDCB]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      id="login-identifier"
                      name="identifier"
                      type="text"
                      value={identifier}
                      onChange={(event) => setIdentifier(event.target.value)}
                      autoComplete="username"
                      aria-invalid={Boolean(errors.identifier)}
                      placeholder="Login yoki username"
                      className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#3269DB] focus:outline-none focus:ring-4 focus:ring-[#3269DB]/15"
                    />
                  </div>
                  {errors.identifier && (
                    <p className="mt-1 text-xs font-medium text-[#B42318]">{errors.identifier}</p>
                  )}
                </div>

                <div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      aria-invalid={Boolean(errors.password)}
                      placeholder="Parol"
                      className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-12 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#3269DB] focus:outline-none focus:ring-4 focus:ring-[#3269DB]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033]"
                      aria-label={showPassword ? "Parolni yashirish" : "Parolni ko'rsat"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-xs font-medium text-[#B42318]">{errors.password}</p>
                  )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-2 text-sm text-[#475569]">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(event) => setRemember(event.target.checked)}
                      className="h-4 w-4 rounded border-[#CBD5E1] text-[#3269DB] focus:ring-2 focus:ring-[#3269DB]/30"
                    />
                    Remember me
                  </label>
                  <Link
                    className="text-sm font-semibold text-[#3269DB] hover:text-[#2457BC] hover:underline"
                    to="/forgot-password"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3269DB] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#3269DB]/25 transition hover:bg-[#2457BC] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#3269DB]/30 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sign in...
                    </>
                  ) : (
                    "Sign in"
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-[#64748B]">
                Don&apos;t have an account?{" "}
                <Link
                  className="font-semibold text-[#3269DB] hover:text-[#2457BC] hover:underline"
                  to="/register"
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}