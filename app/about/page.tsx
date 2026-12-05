import type { Metadata } from "next";
import Link from "next/link";
import styles from "./about.module.css";
import { HADDIR_ABOUT_DESCRIPTION } from "../../features/seo/about-content";

export const metadata: Metadata = {
  title: "حول حاضر | منصة التذاكر والفعاليات في السودان",
  description: HADDIR_ABOUT_DESCRIPTION,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main dir="rtl" lang="ar" className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Link href="/" className={styles.brand} aria-label="حاضر - الرئيسية">
            <span className={styles.brandMark}>ح</span>
            <span>حاضر</span>
          </Link>
          <Link href="/" className={styles.backLink}>
            <span aria-hidden="true">→</span>
            العودة إلى الرئيسية
          </Link>
        </header>

        <article className={styles.aboutCard}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} />
            منصتك للفعاليات والتذاكر في السودان
          </div>
          <div className={styles.heading}>
            <span className={styles.headingMark} aria-hidden="true">ح</span>
            <div>
              <h1>حول حاضر</h1>
              <p className={styles.subtitle}>كل الفعاليات.. في مكان واحد.</p>
            </div>
          </div>
          <div className={styles.divider} />
          <p className={styles.description}>{HADDIR_ABOUT_DESCRIPTION}</p>
          <div className={styles.bottomLine}>
            <span className={styles.accentLine} />
            <span>حاضر — اكتشف، احجز، واحضر</span>
          </div>
        </article>

        <footer className={styles.footer}>
          <span>© حاضر</span>
          <span className={styles.footerDot} />
          <span>منصة التذاكر والفعاليات في السودان</span>
        </footer>
      </div>
    </main>
  );
}
