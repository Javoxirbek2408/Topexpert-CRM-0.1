import { Plug } from "lucide-react";
import PagePlaceholder from "../components/PagePlaceholder";

export default function Integrations() {
  return (
    <PagePlaceholder
      icon={Plug}
      title="Integratsiya va botlar"
      description="Tashqi xizmatlar, botlar va API ulushlari bilan bog‘lanish."
      notes={[
        "Google Sheets",
        "Telegram bot",
        "SMS va email",
        "API ulushlar",
      ]}
      accent="emerald"
    />
  );
}