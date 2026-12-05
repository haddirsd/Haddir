import type { Metadata } from "next";
import { HADDIR_ABOUT_DESCRIPTION } from "../../features/seo/about-content";

export const metadata: Metadata = {
  title: "حول حاضر | منصة التذاكر والفعاليات في السودان",
  description: HADDIR_ABOUT_DESCRIPTION,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main dir="rtl" lang="ar" style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 20px" }}>
      <a href="/" style={{ display: "inline-block", marginBottom: "24px" }}>العودة إلى الرئيسية</a>
      <article>
        <h1 style={{ fontSize: "clamp(1.5rem, 4vw, 2.2rem)", lineHeight: 1.5, margin: "0 0 16px" }}>
          حول حاضر
        </h1>
        <p style={{ fontSize: "1rem", lineHeight: 2, margin: 0 }}>
          {HADDIR_ABOUT_DESCRIPTION}
        </p>
      </article>
    </main>
  );
}
