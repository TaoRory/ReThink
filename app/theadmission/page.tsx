import type { Metadata } from "next";
import { AdmissionPage } from "@/components/admission/AdmissionPage";
import { dict } from "@/lib/i18n";

export const metadata: Metadata = {
  title: { absolute: dict.vi.admission.meta.title },
  description: dict.vi.admission.meta.description,
  alternates: {
    canonical: "/theadmission",
    languages: { vi: "/theadmission", en: "/en/theadmission" },
  },
  openGraph: {
    title: dict.vi.admission.meta.title,
    description: dict.vi.admission.meta.description,
    images: [{ url: "/theadmission/og.jpg", width: 1200, height: 630 }],
    locale: "vi_VN",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function Page() {
  return <AdmissionPage locale="vi" />;
}
