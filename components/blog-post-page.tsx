"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { BlogPoll } from "@/components/blog-poll";
import { MarkdownContent, parseMarkdown, type HeadingBlock } from "@/components/markdown-content";
import { PortfolioShell } from "@/components/portfolio-shell";
import { TagList } from "@/components/tag-list";
import type { BlogPost } from "@/lib/blog-posts";
import { type Language, translations } from "@/lib/i18n/index";
import { localizedPath } from "@/lib/routes";
import styles from "@/styles/portfolio.module.css";

type BlogPostPageProps = {
  initialLanguage: Language;
  post: BlogPost;
  alternateLanguagePath?: string;
};

const readerThemes = ["light", "sepia", "dark"] as const;

type ReaderTheme = (typeof readerThemes)[number];

const READER_THEME_STORAGE_KEY = "reader-theme";
const READING_POSITION_STORAGE_PREFIX = "blog-reading-position";
const COMPLETED_READING_THRESHOLD = 0.90;

function getReadingPositionStorageKey(language: Language, slug: string) {
  return `${READING_POSITION_STORAGE_PREFIX}:${language.toLowerCase()}:${slug}`;
}

function getStoredReadingPosition(storageKey: string) {
  const value = Number(window.localStorage.getItem(storageKey));

  return Number.isFinite(value) &&
    value > 0 &&
    value < COMPLETED_READING_THRESHOLD
    ? value
    : null;
}

// based on 200 wpm
function getReadingTimeMinutes(content: string) {
  const words = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]+`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[[^\]]+\]\([^)]+\)/g, " ")
    .replace(/[#>*_~`\-\d.]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 200));
}

export function BlogPostPage({ initialLanguage, post, alternateLanguagePath }: BlogPostPageProps) {
  const t = translations[initialLanguage];
  const articleRef = useRef<HTMLElement | null>(null);
  const [readingProgress, setReadingProgress] = useState(0);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>("light");
  const [showToTop, setShowToTop] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
  const blocks = useMemo(() => parseMarkdown(post.content), [post.content]);
  const headings = useMemo(
    () => blocks.filter((block): block is HeadingBlock => block.type === "heading"),
    [blocks],
  );

  useEffect(() => {
    const saved = window.localStorage.getItem(READER_THEME_STORAGE_KEY);
    const theme = readerThemes.find((option) => option === saved);
    if (theme) setReaderTheme(theme);
  }, []);

  const selectReaderTheme = (theme: ReaderTheme) => {
    setReaderTheme(theme);
    window.localStorage.setItem(READER_THEME_STORAGE_KEY, theme);
  };

  useEffect(() => {
    const root = articleRef.current;

    if (!root) {
      return;
    }

    const storageKey = getReadingPositionStorageKey(initialLanguage, post.slug);
    let hasRestoredReadingPosition = false;
    let restoreFrame: number | null = null;
    let lastSavedPosition = getStoredReadingPosition(storageKey) ?? 0;

    const getReadingMetrics = () => {
      const rect = root.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const articleTop = window.scrollY + rect.top;
      const scrollableDistance = Math.max(rect.height - viewportHeight, 1);
      const progressed = (0 - rect.top) / scrollableDistance;
      const clamped = Math.min(1, Math.max(0, progressed));

      return { articleTop, clamped, scrollableDistance };
    };

    const saveReadingPosition = (position: number) => {
      if (position >= COMPLETED_READING_THRESHOLD) {
        window.localStorage.removeItem(storageKey);
        lastSavedPosition = 0;
        return;
      }

      if (Math.abs(position - lastSavedPosition) < 0.01) {
        return;
      }

      window.localStorage.setItem(storageKey, position.toFixed(4));
      lastSavedPosition = position;
    };

    const updateScrollState = () => {
      const { clamped } = getReadingMetrics();
      setReadingProgress(clamped);
      setShowToTop(window.scrollY > window.innerHeight);
      setActiveHeadingId(
        headings.findLast(({ id }) => {
          const heading = document.getElementById(id);
          return heading && heading.getBoundingClientRect().top <= 120;
        })?.id ?? null,
      );

      if (hasRestoredReadingPosition) {
        saveReadingPosition(clamped);
      }
    };

    restoreFrame = requestAnimationFrame(() => {
      const savedPosition = getStoredReadingPosition(storageKey);

      if (savedPosition !== null) {
        const { articleTop, scrollableDistance } = getReadingMetrics();
        window.scrollTo({
          top: articleTop + savedPosition * scrollableDistance,
          behavior: "auto",
        });
      }

      hasRestoredReadingPosition = true;
      updateScrollState();
    });

    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      if (restoreFrame !== null) {
        cancelAnimationFrame(restoreFrame);
      }

      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [headings, initialLanguage, post.slug]);

  const progressPercent = Math.round(readingProgress * 100);
  const readingTimeMinutes = getReadingTimeMinutes(post.content);
  const hasInlinePoll = blocks.some((block) => block.type === "poll");
  const pollLabels = {
    vote: t.blog.pollVote,
    cancel: t.blog.pollCancel,
    votes: t.blog.pollVotes,
    voted: t.blog.pollVoted,
    undo: t.blog.pollUndo,
    loading: t.blog.pollLoading,
    privacy: t.blog.pollPrivacy,
    privacyLink: t.blog.pollPrivacyLink,
    error: t.blog.pollError,
  };
  const pollNodes = post.polls.map((poll) => (
    <BlogPoll
      key={poll.id}
      poll={poll}
      privacyHref={`https://akaduy.dev${localizedPath(initialLanguage, "privacy")}`}
      labels={pollLabels}
    />
  ));

  return (
    <PortfolioShell
      activeTab="blog"
      language={initialLanguage}
      pagePath={`blog/${post.slug}`}
      alternateLanguagePath={alternateLanguagePath}
      themeClass={`reader-theme-${readerTheme}`}
      sidebarFirst
      sidebarSticky
      sidebar={
        <>
          <section className={styles.box}>
            <h2 className={styles.boxTitle}>{t.blog.readerTheme}</h2>
            <div className={`${styles.boxContent} ${styles.themes}`} role="group" aria-label={t.blog.readerTheme}>
              {readerThemes.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => selectReaderTheme(theme)}
                  aria-pressed={readerTheme === theme}
                >
                  {t.blog.readerThemes[theme]}
                </button>
              ))}
            </div>
          </section>
          {headings.length > 0 && (
            <nav className={styles.box} aria-label={t.blog.contents}>
              <p className={styles.boxTitle}>
                {t.blog.contents}
                <span className={styles.date}>{progressPercent}%</span>
              </p>
              <ol className={styles.contents}>
                {headings.map((heading) => (
                  <li key={heading.id} data-nested={heading.level > 1 ? "" : undefined}>
                    <a
                      href={`#${heading.id}`}
                      aria-current={activeHeadingId === heading.id ? "location" : undefined}
                    >
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </>
      }
    >
      <div className={styles.progress} aria-hidden="true">
        <div style={{ width: `${progressPercent}%` }} />
      </div>
      <button
        type="button"
        className={styles.toTop}
        hidden={!showToTop}
        aria-label={t.blog.backToTop}
        onClick={() => {
          document.getElementById("article-title")?.focus({ preventScroll: true });
          window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        }}
      >
        <ArrowUp size={16} />
      </button>

      <article ref={articleRef} className={`${styles.box} ${styles.article}`}>
        <div className={styles.paper} aria-hidden="true" />
        <div className={styles.boxHeader}>
          <h1 id="article-title" tabIndex={-1}>{post.title}</h1>
        </div>
        <div className={styles.articleMeta}>
          <span>
            <time dateTime={post.date.split("-").reverse().join("-")}>{post.date}</time>
            {" · "}{readingTimeMinutes} {t.blog.minuteRead}
          </span>
          <TagList tags={post.tags} />
        </div>
        <div className={styles.articleBody}>
          <MarkdownContent
            blocks={blocks}
            polls={pollNodes}
            readerStyle={post.style}
            afterFirstRule={hasInlinePoll ? null : pollNodes[0]}
          />
        </div>
        <div className={styles.boxFooter}>
          <a className={styles.link} href={localizedPath(initialLanguage, "blog")}>« {t.nav.blog}</a>
        </div>
      </article>
    </PortfolioShell>
  );
}
