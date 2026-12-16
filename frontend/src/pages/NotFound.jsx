import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="text-center">
        <div className="text-6xl font-black text-topex">404</div>
        <h1 className="mt-3 text-2xl font-bold">Sahifa topilmadi</h1>
        <p className="mt-1 text-sm text-gray-500">Keling, bosh sahifaga qaytaylik.</p>
        <Link
          to="/dashboard"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-topex px-4 py-2 text-sm font-semibold text-white hover:bg-black"
        >
          <Home className="h-4 w-4" /> Dashboard
        </Link>
      </div>
    </div>
  );
}
