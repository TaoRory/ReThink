import type { Metadata } from "next";
import { AdmissionPage } from "@/components/admission/AdmissionPage";
import { dict } from "@/lib/i18n";

export const metadata: Metadata = {
  title: { absolute: dict.en.admission.meta.title },
  description: dict.en.admission.meta.description,
  alternates: {
    canonical: "/en/theadmission",
    languages: { vi: "/theadmission", en: "/en/theadmission" },
  },
  openGraph: {
    title: dict.en.admission.meta.title,
    description: dict.en.admission.meta.description,
    images: [{ url: "/theadmission/og.jpg", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function Page() {
  return <AdmissionPage locale="en" />;
}
