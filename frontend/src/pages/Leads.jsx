import { UserPlus } from "lucide-react";
import PagePlaceholder from "../components/PagePlaceholder";

export default function Leads() {
  return (
    <PagePlaceholder
      icon={UserPlus}
      title="Lidlar"
      description="Yangi lidlar, ularning holati va muloqot tarixi."
      notes={[
        "Lidlar ro‘yxati",
        "Filtrlar va qidiruv",
        "Muloqot tarixi",
        "Ehtiyot chorralari",
      ]}
      accent="blue"
    />
  );
}