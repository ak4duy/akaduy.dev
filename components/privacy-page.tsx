import { PortfolioShell } from "@/components/portfolio-shell";
import { type Language, translations } from "@/lib/i18n/index";
import styles from "@/styles/portfolio.module.css";

export function PrivacyPage({ initialLanguage }: { initialLanguage: Language }) {
  const content = translations[initialLanguage].privacy;

  return (
    <PortfolioShell language={initialLanguage} pagePath="privacy">
      <article className={styles.box}>
        <div className={styles.boxHeader}>
          <h1>{content.title}</h1>
          <span className={styles.date}>{content.updated}</span>
        </div>
        <div className={styles.document}>
          <p>{content.intro}</p>
          {content.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
        </div>
      </article>
    </PortfolioShell>
  );
}
