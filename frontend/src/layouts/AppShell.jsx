import { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  Moon,
  Sun,
  UserRound,
  LogOut,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../context/useTheme";
import logo from "../assets/tt-logo.jpg";

const mutedClass = (dark) => (dark ? "text-slate-400" : "text-slate-500");

/* =========================
   SEARCH
========================= */

function SearchBar({ dark }) {
  return (
    <div className="relative min-w-0 max-w-2xl flex-1">
      <Search
        size={19}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        type="search"
        placeholder="Qidirish: talaba, lid, guruh..."
        className={`crm-search-input h-11 w-full rounded-full border pl-11 pr-4 text-sm ${
          dark
            ? "border-slate-700 bg-[#17243A] text-white placeholder:text-slate-500 focus:border-blue-500"
            : "border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-blue-400"
        }`}
      />
    </div>
  );
}

/* =========================
   PROFILE MENU
========================= */

function ProfileMenu({ dark, name, subtitle, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function outside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function escape(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);

    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <div
      ref={menuRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${name}, ${subtitle}`}
        className={`flex items-center gap-2 rounded-xl px-2 py-2 transition ${
          dark ? "hover:bg-slate-800" : "hover:bg-slate-50"
        }`}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-950 text-sm font-bold text-white">
          {name.slice(0, 2).toUpperCase()}
        </div>

        <div className="hidden text-left sm:block">
          <p className={`text-sm font-bold ${dark ? "text-white" : "text-slate-900"}`}>
            {name}
          </p>
          <p className={`text-xs ${mutedClass(dark)}`}>{subtitle}</p>
        </div>

        <ChevronDown
          size={15}
          className={`transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <>
          {/* Hover bo'g'i: menyuga o'tishda orqa bo'shliq tufayli yopilmasligi uchun */}
          <div aria-hidden="true" className="absolute right-0 top-full h-2 w-48" />
          <div
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            className={`absolute right-0 top-full z-50 mt-2 w-48 rounded-2xl border p-2 shadow-xl ${
              dark ? "border-slate-700 bg-[#17243A]" : "border-slate-200 bg-white"
            }`}
          >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm ${
              dark ? "text-white hover:bg-slate-800" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <UserRound size={17} />
            Profil
          </button>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-500 hover:bg-red-500/10"
          >
            <LogOut size={17} />
            Chiqish
          </button>
          </div>
        </>
      )}
    </div>
  );
}

/* =========================
   THEME SWITCH
========================= */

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
        className={`flex h-7 w-8 items-center justify-center rounded-full transition-all duration-300 active:scale-95 ${
          !dark
            ? "bg-white text-amber-500 shadow-sm ring-1 ring-slate-200"
            : "text-slate-400 hover:text-amber-300"
        }`}
      >
        <Sun
          size={16}
          className={`transition-all duration-500 ease-out ${
            !dark ? "rotate-0 scale-100" : "rotate-90 scale-75 opacity-60"
          }`}
        />
      </button>

      <button
        type="button"
        onClick={() => setDark(true)}
        aria-label="Tungi rejim"
        aria-pressed={dark}
        title="Tungi rejim"
        className={`flex h-7 w-8 items-center justify-center rounded-full transition-all duration-300 active:scale-95 ${
          dark ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-blue-600"
        }`}
      >
        <Moon
          size={16}
          className={`transition-all duration-500 ease-out ${
            dark ? "rotate-0 scale-100" : "rotate-90 scale-75 opacity-60"
          }`}
        />
      </button>
    </div>
  );
}

/* =========================
   NAVBAR
========================= */

function Navbar({ dark, setDark, name, subtitle, onLogout }) {
  return (
    <header
      className={`sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b px-4 md:px-7 ${
        dark
          ? "border-slate-800 bg-[#0F192A]/95 backdrop-blur-xl"
          : "border-slate-200 bg-white/95 backdrop-blur-xl"
      }`}
    >
      <div className="hidden shrink-0 items-center gap-3 md:flex">
        <img
          src={logo}
          alt="Tashkent Topexpert Technikum"
          draggable={false}
          className="h-10 w-10 rounded-xl object-cover"
        />

        <div>
          <p className={`text-[10px] ${mutedClass(dark)}`}>TOPEX SCHOOL</p>
          <p className={`text-sm font-bold ${dark ? "text-white" : "text-slate-900"}`}>
            CRM
          </p>
        </div>
      </div>

      <SearchBar dark={dark} />

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <ThemeSwitch dark={dark} setDark={setDark} />

        <button
          type="button"
          aria-label="Bildirishnomalar"
          className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition ${
            dark
              ? "border-slate-700 text-white hover:bg-slate-800"
              : "border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Bell size={19} />
          <span className="absolute right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
            3
          </span>
        </button>

        <div className={`mx-1 h-8 w-px ${dark ? "bg-slate-700" : "bg-slate-200"}`} />

        <ProfileMenu
          dark={dark}
          name={name}
          subtitle={subtitle}
          onLogout={onLogout}
        />
      </div>
    </header>
  );
}

/* =========================
   APP SHELL
========================= */

export default function AppShell() {
  const navigate = useNavigate();
  const { dark, setDark } = useTheme();
  const { user, logout } = useAuth();

  const name = user?.fullname || user?.name || "Admin Topex";
  const subtitle = String(user?.roleId) === "1" ? "CEO" : "User";

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        dark ? "bg-[#0B1220] text-white" : "bg-white text-slate-900"
      }`}
    >
      <Sidebar />

      <div className="min-h-screen ml-[100px] max-[600px]:ml-[76px]">
        <Navbar
          dark={dark}
          setDark={setDark}
          name={name}
          subtitle={subtitle}
          onLogout={handleLogout}
        />

        <main className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}