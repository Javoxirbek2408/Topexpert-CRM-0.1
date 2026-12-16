import { Bell, Sun, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";
import ProfileMenu from "./ProfileMenu";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../context/useTheme";

function ThemeSwitch({ dark, setDark }) {
  return (
    <div
      className={`flex h-10 items-center rounded-full border p-1 transition-all duration-300 ${
        dark ? "border-slate-700 bg-[#17243A]" : "border-slate-200 bg-slate-50"
      }`}
      aria-label="Rang rejimini tanlash"
    >
      <button
        type="button"
        onClick={() => setDark(false)}
        aria-label="Kunduzgi rejim"
        aria-pressed={!dark}
        title="Kunduzgi rejim"
        className={`flex h-7 w-8 items-center justify-center rounded-full transition-all duration-200 ${
          !dark
            ? "bg-white text-amber-500 shadow-sm ring-1 ring-slate-200"
            : "text-slate-400 hover:text-amber-300"
        }`}
      >
        <Sun size={16} />
      </button>

      <button
        type="button"
        onClick={() => setDark(true)}
        aria-label="Tungi rejim"
        aria-pressed={dark}
        title="Tungi rejim"
        className={`flex h-7 w-8 items-center justify-center rounded-full transition-all duration-200 ${
          dark ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-blue-600"
        }`}
      >
        <Moon size={16} />
      </button>
    </div>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { dark, setDark } = useTheme();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <header
      className={`sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b px-4 transition-colors duration-300 md:px-7 ${
        dark
          ? "border-slate-800 bg-[#0F192A]/95 backdrop-blur-xl"
          : "border-slate-200 bg-white/95 backdrop-blur-xl"
      }`}
    >
      <div className="hidden shrink-0 items-center gap-3 md:flex">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
          TT
        </div>

        <div>
          <p className={`text-[10px] ${dark ? "text-slate-400" : "text-slate-500"}`}>
            TOPEX SCHOOL
          </p>
          <p className={`text-sm font-bold ${dark ? "text-white" : "text-slate-900"}`}>
            CRM
          </p>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <SearchBar dark={dark} />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <ThemeSwitch dark={dark} setDark={setDark} />

        <button
          type="button"
          aria-label="Bildirishnomalar"
          className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition ${
            dark
              ? "border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Bell size={19} />
          <span className="absolute right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
            3
          </span>
        </button>

        <div className={`mx-1 h-8 w-px ${dark ? "bg-slate-700" : "bg-slate-200"}`} />

        <ProfileMenu dark={dark} onLogout={handleLogout} />
      </div>
    </header>
  );
}