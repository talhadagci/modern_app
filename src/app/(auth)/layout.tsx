import { redirect } from "next/navigation";
import { WalletIcon } from "lucide-react";
import { getCurrentUser } from "@/server/session";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  if (await getCurrentUser()) redirect("/");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10">
      <div className="absolute top-3 right-3 flex items-center gap-1">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
      <div className="flex items-center gap-2 text-2xl font-semibold">
        <WalletIcon className="size-7 text-income" aria-hidden />
        Cüzdanım
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
