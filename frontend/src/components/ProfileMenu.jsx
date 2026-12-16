import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProfileMenu({ dark, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const name = user?.fullName || "Admin Topex";
  const role =
    user?.role === "CEO"
      ? "CEO"
      : user?.role === "TEACHER"
        ? "O'qituvchi"
        : user?.role === "STUDENT"
          ? "O'quvchi"
          : "Topex Manager";
  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "AT"
    : "AT";

  return (
    <div
      ref={menuRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-label={`${name}, ${role}`}
        className={`flex items-center gap-2 rounded-xl px-2 py-2 transition ${
          dark ? "hover:bg-slate-800" : "hover:bg-slate-50"
        }`}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-950 text-sm font-bold text-white">
          {initials}
        </div>

        <div className="hidden text-left sm:block">
          <p className={`text-sm font-bold ${dark ? "text-white" : "text-slate-900"}`}>
            {name}
          </p>
          <p className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>
            {role}
          </p>
        </div>

        <ChevronDown
          size={16}
          className={`transition ${open ? "rotate-180" : ""} ${
            dark ? "text-slate-300" : "text-slate-400"
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute right-0 top-full z-50 w-52 overflow-hidden rounded-2xl border p-2 shadow-2xl ${
            dark
              ? "border-slate-700 bg-[#17243A]"
              : "border-slate-200 bg-white"
          }`}
        >
          <div
            className={`border-b px-3 py-2 ${
              dark ? "border-slate-700" : "border-slate-100"
            }`}
          >
            <p
              className={`text-sm font-bold ${
                dark ? "text-white" : "text-slate-900"
              }`}
            >
              {name}
            </p>
            <p className="text-xs text-slate-400">{role}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/settings");
            }}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
              dark
                ? "text-slate-200 hover:bg-slate-800"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <UserRound size={17} />
            Profil
          </button>

          <div className={`my-1 h-px ${dark ? "bg-slate-700" : "bg-slate-100"}`} />

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-500 transition hover:bg-red-500/10"
          >
            <LogOut size={17} />
            Chiqish
          </button>
        </div>
      )}
    </div>
  );
}