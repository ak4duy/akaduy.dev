import styles from "@/styles/portfolio.module.css";

const TONE_COUNT = 5;

function toneOf(label: string) {
  let hash = 0;
  for (const character of label.toLowerCase()) hash = (hash * 31 + character.codePointAt(0)!) >>> 0;
  return hash % TONE_COUNT;
}

export function TagList({ tags }: { tags: string[] }) {
  return (
    <span className={styles.tags}>
      {tags.map((tag) => (
        <span className={styles.tag} data-tone={toneOf(tag)} key={tag}>{tag}</span>
      ))}
    </span>
  );
}
