import { MessagesSquare } from "lucide-react";
import PagePlaceholder from "../components/PagePlaceholder";

export default function FormsChat() {
  return (
    <PagePlaceholder
      icon={MessagesSquare}
      title="Formalar va chat"
      description="Aralash formalar, savol-javob shakllari va xabarlar aloqa oynasi."
      notes={[
        "Aralash formalar",
        "Savol-javob shakllari",
        "Xabarlar va chat",
        "Bildirishnomalar",
      ]}
      accent="amber"
    />
  );
}