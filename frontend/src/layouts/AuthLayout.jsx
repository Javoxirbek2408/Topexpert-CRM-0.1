import { Link } from "react-router-dom";
import { BarChart3, Users, Wallet } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black p-12 text-white lg:flex">
        <div className="max-w-md">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-black text-white">
            T
          </div>
          <h1 className="mt-6 text-4xl font-black leading-tight">
            Topex <span className="text-blue-300">School</span>
            <br />
            CRM
          </h1>
          <p className="mt-4 text-white/80">
            Talabalar, lidlar, guruhlar va moliyaga bir joydan boshqaring.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { icon: Users, label: "Talabalar" },
              { icon: Wallet, label: "Moliya" },
              { icon: BarChart3, label: "Hisobot" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="rounded-xl bg-white/10 p-3 backdrop-blur">
                <Icon className="h-5 w-5 text-blue-300" />
                <div className="mt-2 text-[11px] text-white/80">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-lg font-black text-white">
            T
          </div>
          <h2 className="mt-4 text-xl font-bold">Hisobga kiring</h2>
          <p className="mt-1 text-sm text-gray-500">
            Demo panel: kirish uslubi keyingi bosqichda qo&apos;shiladi.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 flex items-center justify-center rounded-xl bg-topex px-4 py-2.5 text-sm font-semibold text-white hover:bg-black"
          >
            Dashboardga o&apos;tish
          </Link>
        </div>
      </div>
    </div>
  );
}
