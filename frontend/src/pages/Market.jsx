import { Store } from "lucide-react";
import PagePlaceholder from "../components/PagePlaceholder";

export default function Market() {
  return (
    <PagePlaceholder
      icon={Store}
      title="Market"
      description="Mahsulot katalogi, buyurtmalar va yetkazib berish holatlari."
      notes={[
        "Mahsulot katalogi",
        "Buyurtmalar",
        "Yetkazib berish",
        "Bo‘lim hisobotlari",
      ]}
      accent="blue"
    />
  );
}