import { LayoutDashboardIcon, ListIcon, PiggyBankIcon, TagsIcon } from "lucide-react";

export const NAV_LINKS = [
  { href: "/", label: "Özet", icon: LayoutDashboardIcon },
  { href: "/islemler", label: "İşlemler", icon: ListIcon },
  { href: "/butce", label: "Bütçe", icon: PiggyBankIcon },
  { href: "/kategoriler", label: "Kategoriler", icon: TagsIcon },
] as const;
