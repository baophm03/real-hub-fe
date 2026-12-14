import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { setRequestLocale, getMessages } from "next-intl/server";
import { TenantBranding } from "@/components/shared/tenant-branding";
import { PwaRegister } from "@/components/pwa/pwa-register";
import { OneSignalProvider } from "@/components/push/onesignal-provider";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <TenantBranding />
      <PwaRegister />
      <OneSignalProvider />
      {children}
    </NextIntlClientProvider>
  );
}
