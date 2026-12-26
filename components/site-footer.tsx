import styles from "@/styles/portfolio.module.css";

export function SiteFooter({ privacyHref }: { privacyHref: string }) {
  return (
    <footer className={styles.footer}>
      <div>
        <p>
          © {new Date().getFullYear()} akaduy. Writing licensed under{" "}
          <a
            className={styles.link}
            href="https://creativecommons.org/licenses/by-nc-nd/4.0/"
            target="_blank"
            rel="noopener noreferrer license"
          >
            CC BY-NC-ND 4.0
          </a>
        </p>
        <nav aria-label="Footer">
          <a href="https://github.com/ak4duy/akaduy.dev" target="_blank" rel="noopener noreferrer">Source</a>
          <a href="https://buymeacoffee.com/akaduy" target="_blank" rel="noopener noreferrer">Donate</a>
          <a href={privacyHref}>Privacy</a>
        </nav>
      </div>
    </footer>
  );
}
