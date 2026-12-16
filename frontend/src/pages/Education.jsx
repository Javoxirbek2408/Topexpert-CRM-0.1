import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  UserRound,
  Users,
  UsersRound,
} from "lucide-react";
import { useTheme } from "../context/useTheme";

const sections = [
  {
    to: "/students",
    title: "Talabalar",
    description: "Talabalar ro‘yxati, ma’lumotlari va shaxsiy sahifalar.",
    icon: Users,
    iconClass: "bg-blue-500/10 text-blue-500",
  },
  {
    to: "/directions",
    title: "Yo‘nalishlar",
    description: "Ta’lim yo‘nalishlari, kurslar va ular tavsifi.",
    icon: BookOpen,
    iconClass: "bg-purple-500/10 text-purple-500",
  },
  {
    to: "/groups",
    title: "Guruhlar",
    description: "Guruhlar, jadval va dars check-lari.",
    icon: UsersRound,
    iconClass: "bg-emerald-500/10 text-emerald-500",
  },
  {
    to: "/teachers",
    title: "O‘qituvchilar",
    description: "O‘qituvchilar, fanlar va guruh tayyorgarligi.",
    icon: UserRound,
    iconClass: "bg-amber-500/10 text-amber-500",
  },
];

export default function Education() {
  const { dark } = useTheme();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold md:text-2xl">Ta’lim bo‘limi</h1>
          <p className={`mt-1 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>
            Talabalar, yo‘nalishlar, guruhlar va o‘qituvchilar bo‘limi
          </p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
            dark
              ? "border-slate-800 bg-[#111C2E] text-white"
              : "border-slate-200 bg-white text-slate-900"
          }`}
        >
          <GraduationCap size={17} className="text-blue-500" />
          4 bo‘lim
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <Link
              key={section.to}
              to={section.to}
              className={`group flex min-h-[190px] flex-col justify-between rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                dark
                  ? "border-slate-800 bg-[#111C2E] text-white"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${section.iconClass}`}
              >
                <Icon size={24} />
              </div>

              <div>
                <h2 className="text-base font-bold">{section.title}</h2>
                <p
                  className={`mt-1 text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}
                >
                  {section.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 text-xs font-semibold text-blue-500">
                <span>Kirish</span>
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}