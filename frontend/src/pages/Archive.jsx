import { Archive as ArchiveIcon } from "lucide-react";
import PagePlaceholder from "../components/PagePlaceholder";

export default function Archive() {
  return (
    <PagePlaceholder
      icon={ArchiveIcon}
      title="Arxiv"
      description="Yopiq guruhlar, o‘tgan ta’lim va eski ma’lumotlar."
      notes={[
        "O‘chirilmagan guruhlar",
        "O‘tgan semestrlar",
        "Ta’lim natijalari",
        "Hujjat va fayl nusxalari",
      ]}
      accent="slate"
    />
  );
}