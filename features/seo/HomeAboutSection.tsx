import { HADDIR_ABOUT_DESCRIPTION } from "./about-content";

export function HomeAboutSection() {
  return (
    <section
      aria-labelledby="home-about-title"
      style={{
        maxWidth: "900px",
        margin: "36px auto 24px",
        padding: "20px 16px",
        textAlign: "right",
        opacity: 0.82,
      }}
    >
      <h2 id="home-about-title" style={{ fontSize: "1.05rem", lineHeight: 1.6, margin: "0 0 8px" }}>
        عن حاضر
      </h2>
      <p style={{ fontSize: "0.88rem", lineHeight: 1.9, margin: "0 0 10px" }}>
        {HADDIR_ABOUT_DESCRIPTION}
      </p>
      <a href="/about" style={{ fontSize: "0.88rem", fontWeight: 600, textDecoration: "underline" }}>
        اعرف أكثر
      </a>
    </section>
  );
}
