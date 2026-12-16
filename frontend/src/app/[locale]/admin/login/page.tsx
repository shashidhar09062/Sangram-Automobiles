import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { AdminLogin } from "@/components/admin/admin-login";

export const metadata: Metadata = {
  title: { absolute: "Admin Login | Sangram Automobiles" },
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminLogin locale={locale} />;
}
