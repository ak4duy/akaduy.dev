import type { ReactNode } from "react";
import { PortfolioShell } from "@/components/portfolio-shell";
import { TagList } from "@/components/tag-list";
import type { BlogPostSummary } from "@/lib/blog-posts";
import { translations, type Language, type Translation } from "@/lib/i18n";
import { featuredProjectHrefs, projectCreationDates } from "@/lib/portfolio-config";
import { localizedPath } from "@/lib/routes";
import styles from "@/styles/portfolio.module.css";

type PageProps = {
  language: Language;
  t: Translation;
  workStatus?: ReactNode;
};

type PortfolioPageProps = {
  activeTab: "about" | "experience" | "contact";
  initialLanguage: Language;
  blogPosts: BlogPostSummary[];
  workStatus?: ReactNode;
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

function ProjectList({ items }: { items: Translation["experience"]["projects"] }) {
  return items.map((item) => {
    const createdOn = projectCreationDates[item.href];
    return (
      <a className={styles.row} key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">
        <h3>{item.name}</h3>
        {item.description.map((line) => <p key={line}>{line}</p>)}
        <div className={styles.rowMeta}>
          <TagList tags={item.tags} />
          {createdOn && (
            <time className={styles.date} dateTime={createdOn}>
              {dateFormatter.format(new Date(createdOn)).replaceAll("/", "-")}
            </time>
          )}
        </div>
      </a>
    );
  });
}

function ContactIcon({ src }: { src: string }) {
  return (
    <span className={styles.contactIcon}>
      {/* WebKit can skip the repaint after decoding the large Matrix PNG asynchronously. */}
      <img src={src} alt="" width={18} height={18} decoding="sync" />
    </span>
  );
}

const externalLink = { target: "_blank", rel: "noopener noreferrer" };

function AboutPage({ language, t, workStatus, blogPosts }: PageProps & { blogPosts: BlogPostSummary[] }) {
  const experienceItems = [
    ...t.experience.workingOn,
    ...t.experience.projects,
    ...t.experience.tools,
    ...t.experience.contributedTo,
  ];
  const featuredProjects = featuredProjectHrefs.map((href) => {
    const project = experienceItems.find((item) => item.href === href);
    if (!project) throw new Error(`Featured project not found in ${language}: ${href}`);
    return project;
  });

  return (
    <PortfolioShell
      activeTab="about"
      language={language}
      pagePath=""
      sidebar={
        <>
          <section className={styles.box}>
            <div className={styles.boxTitle}>
              <h2>{t.portfolio.recentWriting}</h2>
              <a className={styles.rss} href={`/${language.toLowerCase()}/rss.xml`}>RSS</a>
            </div>
            {blogPosts.map((post) => (
              <a className={styles.row} key={post.slug} href={localizedPath(language, `blog/${post.slug}`)}>
                <span className={styles.date}>{post.date}</span>
                <h3>{post.title}</h3>
              </a>
            ))}
            <div className={styles.boxFooter}>
              <a className={styles.link} href={localizedPath(language, "blog")}>{t.portfolio.viewAll} »</a>
            </div>
          </section>
          <section className={styles.box}>
            <h2 className={styles.boxTitle}>{t.home.contactTitle}</h2>
            {t.contacts.map((contact) => (
              <a className={styles.contact} key={contact.label} href={contact.href} {...(contact.external && externalLink)}>
                <ContactIcon src={contact.icon} />
                {contact.label}
              </a>
            ))}
          </section>
        </>
      }
    >
      <section className={styles.box}>
        <div className={styles.boxHeader}><h1>{t.nav.about}</h1></div>
        <div className={styles.boxContent}>
          {t.home.background.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <dl className={`${styles.boxContent} ${styles.toolkit}`}>
          <dt>{t.home.languagesTitle}</dt>
          <dd>Java / Rust / Python / Linux</dd>
          <dt>{t.home.interestedTitle}</dt>
          <dd>TypeScript / JavaScript / Kotlin / Go</dd>
        </dl>
        <div className={`${styles.boxFooter} ${styles.workStatus}`}>{workStatus}</div>
      </section>
      <section className={styles.box}>
        <div className={styles.boxHeader}>
          <h2>{t.portfolio.selectedWork}</h2>
          <a className={styles.link} href={localizedPath(language, "experience")}>{t.portfolio.viewAll} »</a>
        </div>
        <ProjectList items={featuredProjects} />
      </section>
    </PortfolioShell>
  );
}

function ExperiencePage({ language, t, workStatus }: PageProps) {
  const sections = [
    { id: "working-on", title: t.experience.workingOnTitle, items: t.experience.workingOn },
    { id: "projects", title: t.experience.projectsTitle, items: t.experience.projects },
    { id: "tools", title: t.experience.toolsTitle, items: t.experience.tools },
    { id: "contributed-to", title: t.experience.contributedToTitle, items: t.experience.contributedTo },
  ];

  return (
    <PortfolioShell
      activeTab="experience"
      language={language}
      pagePath="experience"
      sidebarSticky
      sidebar={
        <>
          <nav className={styles.box} aria-label={t.nav.experience}>
            <p className={styles.boxTitle}>{t.nav.experience}</p>
            <div className={styles.sectionLinks}>
              {sections.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
            </div>
          </nav>
          <figure className={`${styles.box} ${styles.amp}`} data-amp aria-hidden="true">
            <canvas />
          </figure>
        </>
      }
    >
      <section className={styles.box}>
        <div className={styles.boxHeader}><h1>{t.nav.experience}</h1></div>
        <p className={styles.boxContent}>{t.portfolio.experienceIntro}</p>
        <div className={`${styles.boxFooter} ${styles.workStatus}`}>{workStatus}</div>
      </section>
      {sections.map(({ id, title, items }) => (
        <section className={styles.box} id={id} key={id}>
          <div className={styles.boxHeader}><h2>{title}</h2></div>
          <ProjectList items={items} />
        </section>
      ))}
    </PortfolioShell>
  );
}

function ContactPage({ language, t }: PageProps) {
  return (
    <PortfolioShell
      activeTab="contact"
      language={language}
      pagePath="contact"
      sidebar={
        <section className={styles.box}>
          <p className={styles.boxTitle}>akaduy</p>
          <div className={styles.boxContent}>
            <img className={styles.profile} src="/favicon-200x200.jpg" alt="" width={200} height={200} />
            <p className={styles.preLine}>{t.home.intro}</p>
          </div>
        </section>
      }
    >
      <section className={styles.box}>
        <div className={styles.boxHeader}><h1>{t.nav.contact}</h1></div>
        <p className={styles.boxContent}>{t.portfolio.contactIntro}</p>
      </section>
      <div className={styles.box}>
        {t.contacts.map((contact) => (
          <a className={styles.contact} key={contact.label} href={contact.href} {...(contact.external && externalLink)}>
            <ContactIcon src={contact.icon} />
            <div>
              <h2>{contact.label}</h2>
              <p>{contact.value}</p>
            </div>
          </a>
        ))}
      </div>
    </PortfolioShell>
  );
}

export function PortfolioPage({ activeTab, initialLanguage, blogPosts, workStatus }: PortfolioPageProps) {
  const props = { language: initialLanguage, t: translations[initialLanguage], workStatus };
  if (activeTab === "about") return <AboutPage {...props} blogPosts={blogPosts} />;
  if (activeTab === "experience") return <ExperiencePage {...props} />;
  return <ContactPage {...props} />;
}
