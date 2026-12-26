import type { ReactNode } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { SiteFooter } from "@/components/site-footer";
import { SkyScene } from "@/components/sky";
import { translations, type Language } from "@/lib/i18n";
import { localizedPath } from "@/lib/routes";
import styles from "@/styles/portfolio.module.css";

export function PortfolioShell({
  activeTab,
  language,
  children,
  sidebar,
  sidebarFirst = false,
  sidebarSticky = false,
  pagePath,
  alternateLanguagePath,
  themeClass = "",
}: {
  activeTab?: "about" | "experience" | "blog" | "contact";
  language: Language;
  children: ReactNode;
  sidebar?: ReactNode;
  /** Puts the sidebar above the content on narrow screens. */
  sidebarFirst?: boolean;
  sidebarSticky?: boolean;
  pagePath: string;
  alternateLanguagePath?: string;
  themeClass?: string;
}) {
  const t = translations[language];
  const isHome = activeTab === "about";
  const tabs = [
    { value: "about", label: t.nav.about, href: localizedPath(language) },
    { value: "experience", label: t.nav.experience, href: localizedPath(language, "experience") },
    { value: "blog", label: t.nav.blog, href: localizedPath(language, "blog") },
    { value: "contact", label: t.nav.contact, href: localizedPath(language, "contact") },
  ];

  return (
    <div className={`${styles.page} ${themeClass}`} id="top">
      <a className={styles.skipLink} href="#main-content">{t.portfolio.skipToContent}</a>
      <header className={`${styles.sky} ${isHome ? styles.skyTall : ""}`}>
        <SkyScene />
        <div className={styles.welcome}>
          <div className={styles.wordmark}>
            <a href={localizedPath(language)}>akaduy.dev</a>
            <p>{t.home.footer}</p>
          </div>
        </div>
        {/* power-lines.ts paints the amp under this button. */}
        {isHome && <button type="button" className={styles.terraceAmp} data-strum aria-label={t.stage.amp} />}
        <div className={styles.topBar}>
          <div className={styles.topLinks}>
            {t.experience.workingOn.map(({ name, href }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">{name}</a>
            ))}
          </div>
          <div className={styles.topActions}>
            {/* battery.ts restores the saved level before blog islands hydrate. */}
            <button
              type="button"
              suppressHydrationWarning
              data-battery
              data-empty-label={t.stage.batteryEmpty}
              title={t.stage.battery}
            >
              <span className={styles.batteryCell} aria-hidden="true"><span /></span>
              <span className={styles.srOnly}>{t.stage.battery}</span>
              <span data-battery-value suppressHydrationWarning>100%</span>
              <span data-battery-label hidden suppressHydrationWarning>{t.stage.batteryEmpty}</span>
            </button>
            <button type="button" data-command-palette-open aria-keyshortcuts="Control+K Meta+K /">
              {t.commandPalette.open} <kbd>Ctrl K</kbd>
            </button>
            <LanguageToggle language={language} path={pagePath} alternatePath={alternateLanguagePath} />
          </div>
        </div>
      </header>
      <nav className={styles.navigation} aria-label={t.portfolio.navigation}>
        <div>
          {tabs.map(({ value, label, href }) => (
            <a key={value} href={href} aria-current={activeTab === value ? "page" : undefined}>
              {label}
            </a>
          ))}
        </div>
      </nav>
      <div className={styles.container}>
        <div className={styles.columns}>
          <main className={styles.main} id="main-content" tabIndex={-1}>{children}</main>
          {sidebar && (
            <aside
              className={[
                styles.sidebar,
                sidebarFirst && styles.sidebarFirst,
                sidebarSticky && styles.sidebarSticky,
              ].filter(Boolean).join(" ")}
            >
              {sidebar}
            </aside>
          )}
        </div>
        <a className={styles.pageTop} href="#top">▲ {t.blog.backToTop}</a>
      </div>
      <SiteFooter privacyHref={localizedPath(language, "privacy")} />
    </div>
  );
}
