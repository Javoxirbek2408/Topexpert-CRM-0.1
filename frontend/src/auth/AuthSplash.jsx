import { Loader2 } from "lucide-react";
import TTLogo from "../components/TTLogo";

export default function AuthSplash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-tt-surface px-4">
      <div className="flex flex-col items-center text-center">
        <TTLogo className="h-16 w-16" />
        <div className="mt-5 flex items-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-tt-blue" />
          <span className="text-sm font-semibold text-tt-muted">Yuklanmoqda...</span>
        </div>
      </div>
    </div>
  );
}