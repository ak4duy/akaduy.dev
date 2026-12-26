import { languages, type Language } from "@/lib/i18n/index";
import { localizedPath } from "@/lib/routes";
import styles from "@/styles/portfolio.module.css";

export function LanguageToggle({
  language,
  path,
  alternatePath = path,
}: {
  language: Language;
  path: string;
  alternatePath?: string;
}) {
  return (
    <div className={styles.language}>
      {languages.map((option) =>
        language === option ? (
          <span key={option} aria-current="page">{option}</span>
        ) : (
          <a
            key={option}
            suppressHydrationWarning
            href={localizedPath(option, alternatePath)}
            hrefLang={option === "VN" ? "vi" : "en"}
            lang={option === "VN" ? "vi" : "en"}
            aria-label={option === "VN" ? "Tiếng Việt" : "English"}
            data-language-path={localizedPath(option, alternatePath)}
            data-astro-history="replace"
          >
            {option}
          </a>
        ),
      )}
    </div>
  );
}
