"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "./nav-links";

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
}

/** Masaüstü: başlıktaki yatay menü */
export function DesktopNav() {
  const { t } = useI18n();
  const isActive = useIsActive();
  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label={t("nav.mainMenu")}>
      {NAV_LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
            isActive(href) && "bg-muted text-foreground",
          )}
        >
          {t(label)}
        </Link>
      ))}
    </nav>
  );
}

/** Mobil: ekranın altına sabit menü */
export function MobileNav() {
  const { t } = useI18n();
  const isActive = useIsActive();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      aria-label={t("nav.bottomMenu")}
    >
      <ul className="grid grid-cols-4">
        {NAV_LINKS.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 py-2 text-xs text-muted-foreground",
                isActive(href) && "text-foreground",
              )}
            >
              <Icon className="size-5" aria-hidden />
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
