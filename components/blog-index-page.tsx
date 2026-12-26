"use client";

import { useEffect, useState } from "react";
import { PortfolioShell } from "@/components/portfolio-shell";
import { TagList } from "@/components/tag-list";
import { BLOG_POSTS_PER_PAGE } from "@/lib/blog-config";
import type { BlogPostSummary } from "@/lib/blog-posts";
import { type Language, translations } from "@/lib/i18n";
import { localizedPath } from "@/lib/routes";
import { normalizeSearchText } from "@/lib/search";
import styles from "@/styles/portfolio.module.css";

type BlogIndexPageProps = {
  blogPosts: BlogPostSummary[];
  initialLanguage: Language;
  initialBlogPage?: number;
  alternateLanguagePath?: string;
};

function getBlogMonthKey(date: string) {
  const match = date.match(/^\d{2}-(\d{2})-(\d{4})$/);
  return match ? `${match[2]}-${match[1]}` : null;
}

function getCalendarMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonth(month: string, language: Language) {
  const [year, number] = month.split("-").map(Number);
  return new Intl.DateTimeFormat(language === "VN" ? "vi-VN" : "en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, number - 1, 1));
}

export function BlogIndexPage({
  blogPosts,
  initialLanguage,
  initialBlogPage = 1,
  alternateLanguagePath,
}: BlogIndexPageProps) {
  const t = translations[initialLanguage];
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [month, setMonth] = useState("");
  const [filteredPage, setFilteredPage] = useState(1);
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const tagCounts = new Map<string, number>();
  for (const value of blogPosts.flatMap((post) => post.tags)) {
    tagCounts.set(value, (tagCounts.get(value) ?? 0) + 1);
  }
  const tags = Array.from(tagCounts).sort(([a], [b]) => a.localeCompare(b));
  const monthCounts = new Map<string, number>();
  for (const post of blogPosts) {
    const key = getBlogMonthKey(post.date);
    if (key) monthCounts.set(key, (monthCounts.get(key) ?? 0) + 1);
  }
  const months = Array.from(monthCounts).sort(([a], [b]) => b.localeCompare(a));
  const normalizedSearch = normalizeSearchText(search);
  const hasFilters = Boolean(normalizedSearch || tag || month);
  const filteredPosts = blogPosts.filter((post) =>
    (!normalizedSearch || normalizeSearchText(
      [post.title, post.excerpt, post.date, ...post.tags].join(" "),
    ).includes(normalizedSearch)) &&
    (!tag || post.tags.includes(tag)) &&
    (!month || getBlogMonthKey(post.date) === month),
  );
  const pageCount = Math.max(1, Math.ceil(filteredPosts.length / BLOG_POSTS_PER_PAGE));
  const currentPage = Math.min(hasFilters ? filteredPage : initialBlogPage, pageCount);
  const posts = filteredPosts.slice(
    (currentPage - 1) * BLOG_POSTS_PER_PAGE,
    currentPage * BLOG_POSTS_PER_PAGE,
  );
  const pageHref = (page: number) =>
    localizedPath(initialLanguage, page === 1 ? "blog" : `blog/${page}`);

  function selectTag(value: string) {
    setTag(value);
    setFilteredPage(1);
  }

  function selectMonth(value: string) {
    setMonth(value);
    setFilteredPage(1);
  }

  function clearFilters() {
    setSearch("");
    setTag("");
    setMonth("");
    setFilteredPage(1);
  }

  return (
    <PortfolioShell
      activeTab="blog"
      language={initialLanguage}
      pagePath={initialBlogPage === 1 ? "blog" : `blog/${initialBlogPage}`}
      alternateLanguagePath={alternateLanguagePath}
      sidebarFirst
      sidebar={
        <>
          <div className={styles.box}>
            <div className={styles.boxContent}>
              <input
                type="search"
                className={styles.search}
                value={search}
                placeholder={t.blog.searchPlaceholder}
                aria-label={t.blog.searchPlaceholder}
                onChange={(event) => { setSearch(event.target.value); setFilteredPage(1); }}
              />
            </div>
          </div>
          <section className={styles.box}>
            <h2 className={styles.boxTitle}>{t.blog.tagFilterLabel}</h2>
            <div className={styles.filterList}>
              <button type="button" aria-pressed={!tag} onClick={() => selectTag("")}>{t.blog.allTags}</button>
              {tags.map(([value, count]) => (
                <button type="button" key={value} aria-pressed={tag === value} onClick={() => selectTag(value)}>
                  {value} <span>({count})</span>
                </button>
              ))}
            </div>
          </section>
          <section className={styles.box}>
            <h2 className={styles.boxTitle}>{t.blog.archive}</h2>
            <div className={styles.filterList}>
              <button type="button" aria-pressed={!month} onClick={() => selectMonth("")}>{t.portfolio.allMonths}</button>
              {months.map(([key, count]) => (
                <button type="button" key={key} aria-pressed={month === key} onClick={() => selectMonth(key)}>
                  {formatMonth(key, initialLanguage)} <span>({count})</span>
                </button>
              ))}
            </div>
          </section>
        </>
      }
    >
      <section className={styles.box}>
        <div className={styles.boxHeader}>
          <h1>{t.nav.blog}</h1>
          <a className={styles.rss} href={`/${initialLanguage.toLowerCase()}/rss.xml`}>RSS</a>
        </div>
        <div className={styles.blogIntro}>
          <p>{t.portfolio.blogIntro}</p>
          <figure className={styles.pedalboard} data-pedalboard aria-hidden="true">
            <canvas />
          </figure>
        </div>
      </section>

      <section className={styles.box} aria-label={t.home.blogPostsTitle}>
        {posts.map((post) => (
          <a className={styles.row} key={post.slug} href={localizedPath(initialLanguage, `blog/${post.slug}`)}>
            <h2>{post.title}</h2>
            <p>{post.excerpt}</p>
            <div className={styles.rowMeta}>
              <TagList tags={post.tags} />
              <span className={styles.date}>{post.date}</span>
            </div>
          </a>
        ))}
        {posts.length === 0 && <p className={styles.emptyState}>{t.blog.noSearchResults}</p>}
        <div className={styles.boxFooter}>
          <span aria-live="polite">{t.home.blogPostsTitle}: {filteredPosts.length}</span>
          {hasFilters ? (
            <button type="button" className={styles.link} onClick={clearFilters}>{t.portfolio.resetFilters}</button>
          ) : today && (
            <span>
              {t.blog.thisMonth}: {monthCounts.get(getCalendarMonthKey(today)) ?? 0}
              {" · "}{t.blog.lastMonth}: {monthCounts.get(getCalendarMonthKey(new Date(today.getFullYear(), today.getMonth() - 1, 1))) ?? 0}
            </span>
          )}
        </div>
      </section>

      {pageCount > 1 && (
        <nav className={styles.pagination} aria-label={t.portfolio.pagination}>
          {hasFilters ? (
            <button type="button" disabled={currentPage === 1} onClick={() => setFilteredPage(currentPage - 1)}>{t.portfolio.previousPage}</button>
          ) : currentPage > 1 && (
            <a href={pageHref(currentPage - 1)}>{t.portfolio.previousPage}</a>
          )}
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) =>
            hasFilters ? (
              <button type="button" key={page} aria-current={page === currentPage ? "page" : undefined} onClick={() => setFilteredPage(page)}>{page}</button>
            ) : (
              <a key={page} href={pageHref(page)} aria-current={page === currentPage ? "page" : undefined}>{page}</a>
            ),
          )}
          {hasFilters ? (
            <button type="button" disabled={currentPage === pageCount} onClick={() => setFilteredPage(currentPage + 1)}>{t.portfolio.nextPage}</button>
          ) : currentPage < pageCount && (
            <a href={pageHref(currentPage + 1)}>{t.portfolio.nextPage}</a>
          )}
        </nav>
      )}
      {!hasFilters && blogPosts.length <= BLOG_POSTS_PER_PAGE && <p className={styles.endNote}>{t.home.morePosts}</p>}
    </PortfolioShell>
  );
}
