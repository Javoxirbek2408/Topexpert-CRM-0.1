import {
  Archive,
  BarChart3,
  Clock,
  LayoutDashboard,
  Settings,
  Settings2,
  Store,
  TrendingUp,
  UserPlus,
  Wallet,
  GraduationCap,
  FormInput,
  Plug,
} from "lucide-react";

export const TECHNICAL_ITEMS = [
  { key: "archive", label: "Arxiv", path: "/archive", icon: Archive },
  {
    key: "education-settings",
    label: "O‘quv sozlamalari",
    path: "/settings/education",
    icon: Settings2,
  },
  {
    key: "forms-chat",
    label: "Formalar va chat",
    path: "/settings/forms",
    icon: FormInput,
  },
  {
    key: "integrations",
    label: "Integratsiya va botlar",
    path: "/settings/integrations",
    icon: Plug,
  },
  { key: "market", label: "Market", path: "/market", icon: Store },
];

export const SALES_ITEMS = [
  { key: "leads", label: "Lidlar", path: "/leads", icon: UserPlus },
];

export const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { key: "education", label: "O‘quv bo‘limi", path: "/education", icon: GraduationCap },
  {
    key: "sales",
    label: "Sotuv",
    path: "/leads",
    icon: TrendingUp,
    children: SALES_ITEMS,
  },
  { key: "finance", label: "Moliya", path: "/finance", icon: Wallet },
  { key: "settings", label: "Sozlamalar", path: "/settings", icon: Settings },
  { key: "reports", label: "Hisobotlar", path: "/reports", icon: BarChart3 },
  { key: "attendance", label: "Xodimlar davomati", path: "/attendance", icon: Clock },
  {
    key: "technical",
    label: "Texnik",
    path: "/archive",
    icon: Settings2,
    children: TECHNICAL_ITEMS,
  },
];

const FLAT_NAV_ITEMS = [
  ...NAV_ITEMS.filter((item) => !item.children),
  ...TECHNICAL_ITEMS,
  ...SALES_ITEMS,
];

export const PAGE_TITLES = Object.fromEntries(
  FLAT_NAV_ITEMS.map((item) => [item.path, item.label])
);