import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Lock, Loader2, ShieldCheck, UserRound } from "lucide-react";
import AuthField from "../components/AuthField";
import TTLogo from "../components/TTLogo";
import { useAuth } from "../auth/AuthContext";
import AuthSplash from "../auth/AuthSplash";
import { authApi } from "../services/authApi";

const USERNAME_RE = /^[A-Za-z0-9_]{3,32}$/;
const inputClass =
  "w-full rounded-xl border border-tt-line bg-white px-3 py-3 text-sm text-tt-ink placeholder:text-[#94A3B8] focus:border-tt-blue focus:outline-none focus:ring-2 focus:ring-tt-blue/20";
const emptyForm = {
  username: "",
  password: "",
  passwordConfirmation: "",
  secret: "",
};

export default function RegisterPage() {
  const { user, status, loading } = useAuth();
  const [publicStatus, setPublicStatus] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState("");
  const [createdUsername, setCreatedUsername] = useState("");
  const [bootstrapSuccess, setBootstrapSuccess] = useState("");

  useEffect(() => {
    if (loading || user) return;
    let active = true;
    authApi
      .status()
      .then((data) => {
        if (active) setPublicStatus(data);
      })
      .catch(() => {
        if (active) setPublicStatus({ hasCEO: false, bootstrapAvailable: false });
      });
    return () => {
      active = false;
    };
  }, [loading, user, user?.id]);

  const mode = loading
    ? "loading"
    : user && status === "ACTIVE"
      ? user.role === "CEO"
        ? "create"
        : "forbidden"
      : user
        ? "forbidden"
        : !publicStatus
          ? "loading"
          : !publicStatus.hasCEO && publicStatus.bootstrapAvailable
            ? "bootstrap"
            : publicStatus.hasCEO
              ? "forbidden"
              : "missing";

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validate = () => {
    const next = {};
    if (!USERNAME_RE.test(form.username.trim())) next.username = "Login 3-32 belgi, faqat harf, raqam va _.";
    if (form.password.length < 8) next.password = "Parol kamida 8 belgi bo'lishi kerak.";
    if (form.password !== form.passwordConfirmation) next.passwordConfirmation = "Parol va tasdiqlash bir xil bo'lishi kerak.";
    if (mode === "bootstrap" && !form.secret.trim()) next.secret = "Sozlash kaliti kiriting.";
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setFormError("");

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (mode === "bootstrap") {
        const data = await authApi.bootstrap({
          username: form.username.trim(),
          password: form.password,
          passwordConfirmation: form.passwordConfirmation,
          secret: form.secret,
        });
        setBootstrapSuccess(data.message || "Administrator yaratildi.");
      } else {
        const data = await authApi.createUser({
          username: form.username.trim(),
          password: form.password,
          passwordConfirmation: form.passwordConfirmation,
        });
        setCreatedUsername(form.username.trim());
        setSuccess(data.message || "O'quvchi yaratildi.");
      }
    } catch (error) {
      if (error.data?.errors) setErrors(error.data.errors);
      setFormError(error.data?.error || "So'rov bajarilmadi. Keyinroq uriningsiz.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setFormError("");
    setSuccess("");
    setCreatedUsername("");
    setBootstrapSuccess("");
    setShowPassword(false);
  };

  if (mode === "loading") return <AuthSplash />;

  const pageTitle =
    mode === "bootstrap"
      ? "Boshlang'ich administrator sozlashi"
      : mode === "create"
        ? "O'quvchi yaratish"
        : mode === "forbidden"
          ? "Faqat administrator"
          : "Administrator topilmadi";

  const pageDescription =
    mode === "bootstrap"
      ? "Tizimda hali administrator yo'q. Bir martalik sozlash kaliti bilan login va parol kiriting."
      : mode === "create"
        ? "Faqat login va parol talab etiladi. O'quvchi o'zi ro'yxatdan o'tmaydi."
        : mode === "forbidden"
          ? "Bu sahifaga administrator hisobi orqali kirish mumkin."
          : "Tizimda administrator topilmadi yoki sozlash kaliti sozlanmagan.";

  const shell = (children, footer) => (
    <div className="min-h-screen bg-tt-surface px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <TTLogo className="h-16 w-16" />
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-tt-muted">
            Tashkent Topexpert Technikum
          </p>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-tt-ink sm:text-3xl">{pageTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-tt-muted">{pageDescription}</p>
        </div>

        <div className="rounded-2xl border border-tt-line bg-white p-6 shadow-[0_20px_60px_rgba(23,32,51,0.10)] sm:p-8">
          {children}
          {footer}
        </div>
      </div>
    </div>
  );

  const footer = (
    <div className="mt-6 border-t border-tt-line pt-5 text-center text-sm text-tt-muted">
      {mode === "bootstrap" ? (
        <Link className="font-semibold text-tt-blue hover:text-tt-blue-dark" to="/login">
          Administrator mavjud bo&apos;lsa, tizimga kiring
        </Link>
      ) : mode === "create" ? (
        <Link className="font-semibold text-tt-blue hover:text-tt-blue-dark" to="/dashboard">
          Dashboardga qaytish
        </Link>
      ) : (
        <Link className="font-semibold text-tt-blue hover:text-tt-blue-dark" to="/login">
          Kirish sahifasiga o&apos;tish
        </Link>
      )}
    </div>
  );

  if (mode === "forbidden") {
    return shell(
      <div className="flex items-start gap-3 rounded-xl bg-tt-surface p-4 text-sm leading-relaxed text-tt-muted ring-1 ring-tt-line">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-tt-blue" />
        <span>Administrator hisobini kiritishdan so&apos;ng bu sahifadan o&apos;quvchi yaratish mumkin.</span>
      </div>,
      footer,
    );
  }

  if (mode === "missing") {
    return shell(
      <div className="rounded-xl bg-tt-surface p-4 text-sm leading-relaxed text-tt-muted ring-1 ring-tt-line">
        Tizimda administrator yo&apos;q. Administrator yaratish uchun serverdagi CEO_BOOTSTRAP_SECRET sozlamalari
        kerak.
      </div>,
      footer,
    );
  }

  if (mode === "bootstrap" && bootstrapSuccess) {
    return shell(
      <div className="rounded-xl bg-[#ECFDF3] p-4 text-sm leading-relaxed text-[#027A48] ring-1 ring-[#ABEFC7]">
        <p className="font-bold">Administrator sozlashi yakunlandi</p>
        <p className="mt-1">{bootstrapSuccess}</p>
        <button
          type="button"
          onClick={resetForm}
          className="mt-3 font-semibold text-[#027A48] hover:underline"
        >
          Yana yaratish
        </button>
      </div>,
      footer,
    );
  }

  if (mode === "create" && success) {
    return shell(
      <div className="rounded-xl bg-[#ECFDF3] p-4 text-sm leading-relaxed text-[#027A48] ring-1 ring-[#ABEFC7]">
        <p className="font-bold">O&apos;quvchi yaratildi</p>
        <p className="mt-1">{success}</p>
        <p className="mt-2 break-all font-semibold">Login: {createdUsername}</p>
        <p className="mt-1 text-xs">Parolni o&apos;quvchiga alohida yozib bering.</p>
        <button
          type="button"
          onClick={resetForm}
          className="mt-3 font-semibold text-[#027A48] hover:underline"
        >
          Yana o&apos;quvchi yaratish
        </button>
      </div>,
      footer,
    );
  }

  return shell(
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {formError && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-[#FEF3F2] px-3 py-2.5 text-sm font-medium text-[#B42318] ring-1 ring-[#FECDCB]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {mode === "bootstrap" && (
        <AuthField id="bootstrap-secret" label="Bir martalik sozlash kaliti" error={errors.secret} hint="Serverdagi CEO_BOOTSTRAP_SECRET qiymati">
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tt-muted" />
            <input
              id="bootstrap-secret"
              type="password"
              value={form.secret}
              onChange={(event) => update("secret", event.target.value)}
              autoComplete="off"
              className={`${inputClass} pl-10`}
            />
          </div>
        </AuthField>
      )}

      <AuthField id="register-username" label="Login" error={errors.username} hint="O'quvchiga beriladigan login">
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tt-muted" />
          <input
            id="register-username"
            value={form.username}
            onChange={(event) => update("username", event.target.value)}
            autoComplete="username"
            className={`${inputClass} pl-10`}
          />
        </div>
      </AuthField>

      <AuthField id="register-password" label="Parol" error={errors.password} hint="Kamida 8 belgi">
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tt-muted" />
          <input
            id="register-password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={(event) => update("password", event.target.value)}
            autoComplete="new-password"
            className={`${inputClass} pl-10 pr-11`}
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

      <AuthField id="register-password-confirmation" label="Parolni tasdiqlash" error={errors.passwordConfirmation}>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tt-muted" />
          <input
            id="register-password-confirmation"
            type={showPassword ? "text" : "password"}
            value={form.passwordConfirmation}
            onChange={(event) => update("passwordConfirmation", event.target.value)}
            autoComplete="new-password"
            className={`${inputClass} pl-10 pr-3`}
          />
        </div>
      </AuthField>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-tt-blue px-4 py-3 text-sm font-bold text-white transition hover:bg-tt-blue-dark disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Yuborilmoqda...
          </>
        ) : mode === "bootstrap" ? (
          "Administrator yaratish"
        ) : (
          "O'quvchi yaratish"
        )}
      </button>
    </form>,
    footer,
  );
}