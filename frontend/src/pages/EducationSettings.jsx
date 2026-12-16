import { Settings2 } from "lucide-react";
import PagePlaceholder from "../components/PagePlaceholder";

export default function EducationSettings() {
  return (
    <PagePlaceholder
      icon={Settings2}
      title="O‘quv sozlamalari"
      description="Ta’lim tizimi, kurslar va guruh o‘qitish sozlamalari."
      notes={[
        "Ta’lim tizimi va kurslar",
        "Guruh va o‘qituvchilar sozlamalari",
        "Davomat va baholash qoidalari",
        "Xatarlar va afzalmalar",
      ]}
      accent="violet"
    />
  );
}