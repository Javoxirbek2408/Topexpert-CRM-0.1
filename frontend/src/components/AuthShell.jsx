import { GraduationCap, Users, Wallet } from "lucide-react";
import TTLogo from "./TTLogo";

const FEATURES = [
  { icon: Users, title: "Talabalar va o'qituvchilar", text: "Har bir holat bo'yicha aniq ma'lumot." },
  { icon: GraduationCap, title: "Davomat va baholash", text: "O'quv jarayoni bir joyda kuzatiladi." },
  { icon: Wallet, title: "Moliya hisobotlari", text: "To'lovlar va xarajatlar shaffof." },
];

export default function AuthShell({ title, description, children, footer }) {
  return (
    <div className="min-h-screen bg-tt-surface text-tt-ink">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,30rem)]">
        <aside className="relative hidden overflow-hidden bg-tt-blue p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5" />

          <div className="relative">
            <TTLogo className="h-14 w-14" />
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
              Tashkent Topexpert Technikum
            </p>
            <h1 className="mt-3 text-3xl font-black leading-tight">
              Ta'lim va boshqaruv
              <br />
              bir joyda.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/80">
              O'quv markazining talaba, o'qituvchi, davomat, baholash va moliyaga oid ma'lumotlarini
              tizimli va xavfsiz boshqaring.
            </p>
          </div>

          <div className="relative mt-10 space-y-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-3 rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-white/90" />
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-white/70">{text}</span>
                </span>
              </div>
            ))}
          </div>

          <div className="relative mt-10 rounded-xl bg-white/10 p-4 text-xs leading-relaxed text-white/75 ring-1 ring-white/15">
            Tashkent Topexpert Technikum — zamonaviy ta'lim va boshqaruv platformasi.
          </div>
        </aside>

        <div className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
          <div className="w-full max-w-md">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <TTLogo className="h-12 w-12" />
              <div>
                <p className="text-sm font-black leading-tight text-tt-ink">Tashkent Topexpert</p>
                <p className="text-xs font-semibold text-tt-muted">Technikum</p>
              </div>
            </div>

            <div className="rounded-2xl border border-tt-line bg-white p-6 shadow-[0_20px_60px_rgba(23,32,51,0.10)] sm:p-8">
              {title && <h2 className="text-2xl font-black tracking-tight text-tt-ink sm:text-3xl">{title}</h2>}
              {description && <p className="mt-2 text-sm leading-relaxed text-tt-muted">{description}</p>}
              {children}
              {footer}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}