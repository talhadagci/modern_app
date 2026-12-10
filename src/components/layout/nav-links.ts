import { LayoutDashboardIcon, ListIcon, PiggyBankIcon, TagsIcon } from "lucide-react";
import type { MessageKey } from "@/i18n/translator";

export const NAV_LINKS: readonly { href: string; label: MessageKey; icon: typeof ListIcon }[] = [
  { href: "/", label: "nav.dashboard", icon: LayoutDashboardIcon },
  { href: "/islemler", label: "nav.transactions", icon: ListIcon },
  { href: "/butce", label: "nav.budget", icon: PiggyBankIcon },
  { href: "/kategoriler", label: "nav.categories", icon: TagsIcon },
];
