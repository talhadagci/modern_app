import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
}

/** Oturumdaki kullanıcıyı (veritabanında hâlâ varsa) döndürür. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  return db.user.findUnique({ where: { id }, select: { id: true, name: true, email: true } });
});

/**
 * Veri erişim katmanının kapısı: oturum yoksa giriş sayfasına yönlendirir.
 * Her sayfa ve sunucu aksiyonu veriye erişmeden önce bunu çağırır.
 */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/giris");
  return user;
}
