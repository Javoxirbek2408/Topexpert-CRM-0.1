import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  DoorOpen,
  UserRound,
  Users,
  UsersRound,
} from "lucide-react";
import { useTheme } from "../context/useTheme";
import "./Education.css";

const sections = [
  {
    to: "/students",
    title: "Talabalar",
    description: "Talabalar ro‘yxati, ma’lumotlari va shaxsiy sahifalar.",
    icon: Users,
    tone: "blue",
  },
  {
    to: "/directions",
    title: "Yo‘nalishlar",
    description: "Ta’lim yo‘nalishlari, kurslar va ular tavsifi.",
    icon: BookOpen,
    tone: "green",
  },
  {
    to: "/rooms",
    title: "Xonalar",
    description: "O‘quv xonalari, binosi, qavati va sig‘ih.",
    icon: DoorOpen,
    tone: "violet",
  },
  {
    to: "/groups",
    title: "Guruhlar",
    description: "Guruhlar, jadval va dars check-lari.",
    icon: UsersRound,
    tone: "amber",
  },
  {
    to: "/teachers",
    title: "O‘qituvchilar",
    description: "O‘qituvchilar, fanlar va guruh tayyorgarligi.",
    icon: UserRound,
    tone: "teal",
  },
];

export default function Education() {
  const { dark } = useTheme();

  return (
    <div
      className="edu-page rounded-[24px] p-4 md:p-6"
      data-dark={dark ? "true" : "false"}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <nav className="edu-crumb" aria-label="Breadcrumb">
            <Link to="/dashboard">Bosh sahifa</Link>
            <span aria-hidden="true">/</span>
            <span>Ta’lim bo‘limi</span>
          </nav>

          <h1 className="edu-title">Ta’lim bo‘limi</h1>
          <p className="edu-subtitle">
            Talabalar, yo‘nalishlar, guruhlar, xonalar va o‘qituvchilar bo‘limi
          </p>
        </div>

        <span className="edu-count">
          <GraduationCap size={16} />
          5 bo‘lim
        </span>
      </div>

      <div className="edu-grid">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <Link
              key={section.to}
              to={section.to}
              className="edu-card"
              data-tone={section.tone}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="edu-icon">
                  <Icon size={24} />
                </div>
                <span className="edu-arrow">
                  <ArrowUpRight size={16} />
                </span>
              </div>

              <div className="mt-4">
                <h2 className="edu-card-title">{section.title}</h2>
                <p className="edu-desc">{section.description}</p>
              </div>

              <div className="edu-card-foot">
                <span className="edu-cta">
                  Kirish
                  <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}