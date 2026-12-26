import type { ReactNode } from "react";

type MarkdownContentStyle = "normal" | "novel";

type MarkdownContentProps = {
  blocks: MarkdownBlock[];
  afterFirstRule?: ReactNode;
  polls: ReactNode[];
  readerStyle?: MarkdownContentStyle;
};

type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; text: string; id: string }
  | { type: "paragraph"; lines: string[] }
  | { type: "quote"; lines: string[] }
  | { type: "unordered-list"; items: string[] }
  | { type: "ordered-list"; items: string[] }
  | { type: "image"; alt: string; src: string }
  | { type: "poll"; index: number }
  | { type: "rule" };

export type HeadingBlock = Extract<MarkdownBlock, { type: "heading" }>;

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/đ/g, "d") //special vnese case
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function findSingleMarkerClose(text: string, marker: "*" | "_", start: number) {
  for (let index = start + 1; index < text.length; index++) {
    if (text[index] !== marker) {
      continue;
    }

    if (text[index - 1] === marker || text[index + 1] === marker) {
      continue;
    }

    return index;
  }

  return -1;
}

function smartenDoubleQuotes(text: string, startsOpen: boolean) {
  let nextQuoteIsOpen = startsOpen;
  let smartText = "";

  for (const character of text) {
    if (character === '"') {
      smartText += nextQuoteIsOpen ? "“" : "”";
      nextQuoteIsOpen = !nextQuoteIsOpen;
    } else {
      smartText += character;
    }
  }

  return { text: smartText, nextQuoteIsOpen };
}

function renderInlineMarkdown(text: string, keyPrefix = "inline"): ReactNode[] {
  const nodes: ReactNode[] = [];
  let index = 0;
  let textBuffer = "";
  let nextQuoteIsOpen = true;

  const flushText = () => {
    if (textBuffer) {
      const smartText = smartenDoubleQuotes(textBuffer, nextQuoteIsOpen);
      nodes.push(smartText.text);
      nextQuoteIsOpen = smartText.nextQuoteIsOpen;
      textBuffer = "";
    }
  };

  const pushNode = (node: ReactNode) => {
    flushText();
    nodes.push(node);
  };

  while (index < text.length) {
    const rest = text.slice(index);
    const link = rest.match(/^\[([^\]]+)\]\(([^)]+)\)/);

    if (link) {
      const href = link[2];
      pushNode(
        <a
          key={`${keyPrefix}-link-${index}`}
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          className="text-primary underline underline-offset-2 hover:no-underline"
        >
          {renderInlineMarkdown(link[1], `${keyPrefix}-link-${index}`)}
        </a>,
      );
      index += link[0].length;
      continue;
    }

    if (text[index] === "`") {
      const endIndex = text.indexOf("`", index + 1);

      if (endIndex !== -1) {
        pushNode(
          <code
            key={`${keyPrefix}-code-${index}`}
            className="border border-border bg-muted px-1 font-mono text-[0.95em]"
          >
            {text.slice(index + 1, endIndex)}
          </code>,
        );
        index = endIndex + 1;
        continue;
      }
    }

    const tripleMarker = text.startsWith("***", index)
      ? "***"
      : text.startsWith("___", index)
        ? "___"
        : null;

    if (tripleMarker) {
      const endIndex = text.indexOf(tripleMarker, index + 3);

      if (endIndex !== -1) {
        pushNode(
          <strong
            key={`${keyPrefix}-strong-em-${index}`}
            className="font-semibold text-foreground"
          >
            <em className="italic">
              {renderInlineMarkdown(
                text.slice(index + 3, endIndex),
                `${keyPrefix}-strong-em-${index}`,
              )}
            </em>
          </strong>,
        );
        index = endIndex + 3;
        continue;
      }
    }

    const doubleMarker = text.startsWith("**", index)
      ? "**"
      : text.startsWith("__", index)
        ? "__"
        : null;

    if (doubleMarker) {
      const endIndex = text.indexOf(doubleMarker, index + 2);

      if (endIndex !== -1) {
        pushNode(
          <strong
            key={`${keyPrefix}-strong-${index}`}
            className="font-semibold text-foreground"
          >
            {renderInlineMarkdown(
              text.slice(index + 2, endIndex),
              `${keyPrefix}-strong-${index}`,
            )}
          </strong>,
        );
        index = endIndex + 2;
        continue;
      }
    }

    const singleMarker: "*" | "_" | null =
      text[index] === "*" ? "*" : text[index] === "_" ? "_" : null;

    if (
      singleMarker &&
      text[index + 1] !== singleMarker &&
      text[index - 1] !== singleMarker
    ) {
      const endIndex = findSingleMarkerClose(text, singleMarker, index);

      if (endIndex !== -1) {
        pushNode(
          <em
            key={`${keyPrefix}-em-${index}`}
            className="italic text-foreground/95"
          >
            {renderInlineMarkdown(
              text.slice(index + 1, endIndex),
              `${keyPrefix}-em-${index}`,
            )}
          </em>,
        );
        index = endIndex + 1;
        continue;
      }
    }

    textBuffer += text[index];
    index++;
  }

  flushText();
  return nodes;
}

function collapseDuplicateRules(blocks: MarkdownBlock[]) {
  return blocks.filter(
    (block, index) =>
      block.type !== "rule" || blocks[index - 1]?.type !== "rule",
  );
}

export function parseMarkdown(content: string): MarkdownBlock[] {
  const lines = content.trim().split(/\r?\n/);
  const blocks: MarkdownBlock[] = [];
  const headingCounts = new Map<string, number>();
  let paragraph: string[] = [];
  let quote: string[] = [];
  let unorderedList: string[] = [];
  let orderedList: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", lines: paragraph });
      paragraph = [];
    }
  };

  const flushQuote = () => {
    if (quote.length > 0) {
      blocks.push({ type: "quote", lines: quote });
      quote = [];
    }
  };

  const flushUnorderedList = () => {
    if (unorderedList.length > 0) {
      blocks.push({ type: "unordered-list", items: unorderedList });
      unorderedList = [];
    }
  };

  const flushOrderedList = () => {
    if (orderedList.length > 0) {
      blocks.push({ type: "ordered-list", items: orderedList });
      orderedList = [];
    }
  };

  const flushAll = () => {
    flushParagraph();
    flushQuote();
    flushUnorderedList();
    flushOrderedList();
  };

  const createHeadingId = (text: string) => {
    const baseId = slugify(text) || "section";
    const count = headingCounts.get(baseId) ?? 0;
    headingCounts.set(baseId, count + 1);

    return count === 0 ? baseId : `${baseId}-${count + 1}`;
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushAll();
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushAll();
      const text = heading[2];
      blocks.push({
        type: "heading",
        level: heading[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        text,
        id: createHeadingId(text),
      });
      continue;
    }

    const poll = trimmed.match(/^\{\{blogPoll(?::(\d+))?\}\}$/);
    if (poll) {
      flushAll();
      blocks.push({ type: "poll", index: poll[1] ? Number(poll[1]) : 0 });
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) {
      flushAll();
      blocks.push({ type: "rule" });
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushParagraph();
      flushUnorderedList();
      flushOrderedList();
      quote.push(trimmed.replace(/^>\s?/, ""));
      continue;
    }

    const image = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) {
      flushAll();
      blocks.push({
        type: "image",
        alt: image[1],
        src: image[2],
      });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      flushQuote();
      flushOrderedList();
      unorderedList.push(trimmed.replace(/^[-*]\s+/, ""));
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      flushQuote();
      flushUnorderedList();
      orderedList.push(trimmed.replace(/^\d+\.\s+/, ""));
      continue;
    }

    flushQuote();
    flushUnorderedList();
    flushOrderedList();
    paragraph.push(trimmed);
  }

  flushAll();
  return collapseDuplicateRules(blocks);
}

function Heading({
  level,
  text,
  id,
  readerStyle = "normal",
}: HeadingBlock & { readerStyle?: MarkdownContentStyle }) {
  const isNovel = readerStyle === "novel";
  const content = renderInlineMarkdown(text);
  const anchor = (
    <a
      href={`#${id}`}
      aria-label={`Link to ${text}`}
      className={`absolute text-muted-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 ${
        isNovel ? "right-full top-1/2 mr-2 -translate-y-1/2" : "-left-6"
      }`}
    >
      #
    </a>
  );
  const headingContent = isNovel ? (
    <span className="relative inline-block">
      {anchor}
      {content}
    </span>
  ) : (
    <>
      {anchor}
      {content}
    </>
  );

  if (level === 1) {
    return (
      <h2
        id={id}
        className={`group relative scroll-mt-6 border-b-2 border-dotted border-border pb-2 font-bold text-title first:mt-0 ${
          isNovel
            ? "mt-14 text-center text-xl sm:text-2xl"
            : "mt-10 text-lg sm:text-xl"
        }`}
      >
        {headingContent}
      </h2>
    );
  }

  if (level === 2) {
    return (
      <h3
        id={id}
        className={`group relative scroll-mt-6 font-bold text-title ${
          isNovel
            ? "mt-12 text-center text-lg sm:text-xl"
            : "mt-8 text-base sm:text-lg"
        }`}
      >
        {headingContent}
      </h3>
    );
  }

  return (
    <h4
      id={id}
      className={`group relative scroll-mt-6 font-bold text-title ${
        isNovel ? "mt-10 text-center text-lg" : "mt-6 text-base"
      }`}
    >
      {headingContent}
    </h4>
  );
}

export function MarkdownContent({
  blocks,
  afterFirstRule,
  polls,
  readerStyle = "normal",
}: MarkdownContentProps) {
  const isNovel = readerStyle === "novel";

  return (
    <div className={isNovel ? "text-[15px] leading-8 sm:text-base" : "text-sm leading-7 sm:text-[15px]"}>
      <div className="min-w-0 space-y-4">
        {blocks.map((block, index) => {
          if (block.type === "heading") {
            return <Heading key={index} {...block} readerStyle={readerStyle} />;
          }

          if (block.type === "poll") {
            const pollNode = polls[block.index];
            return pollNode ? <div key={index}>{pollNode}</div> : null;
          }

          if (block.type === "rule") {
            const hasPreviousRule = blocks
              .slice(0, index)
              .some((previousBlock) => previousBlock.type === "rule");

            return (
              <div key={index}>
                <hr className="my-8 border-t-2 border-dotted border-border" />
                {!hasPreviousRule && afterFirstRule}
              </div>
            );
          }

          if (block.type === "image") {
            return (
              <figure
                key={index}
                className="border border-border bg-muted"
              >
                <img
                  src={block.src}
                  alt={block.alt || "Blog image"}
                  className="h-auto w-full"
                  loading="lazy"
                />
                {block.alt && (
                  <figcaption className="border-t border-border px-3 py-1 text-xs text-muted-foreground">
                    {block.alt}
                  </figcaption>
                )}
              </figure>
            );
          }

          if (block.type === "quote") {
            return (
              <blockquote
                key={index}
                className="border border-l-4 border-border bg-muted px-4 py-3"
              >
                <div className="space-y-3 italic">
                  {block.lines.map((line, lineIndex) => (
                    <p key={`${line}-${lineIndex}`}>
                      {renderInlineMarkdown(line)}
                    </p>
                  ))}
                </div>
              </blockquote>
            );
          }

          if (block.type === "unordered-list") {
            return (
              <ul
                key={index}
                className="list-disc space-y-2 pl-7"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={`${item}-${itemIndex}`}>
                    {renderInlineMarkdown(item)}
                  </li>
                ))}
              </ul>
            );
          }

          if (block.type === "ordered-list") {
            return (
              <ol
                key={index}
                className="list-decimal space-y-2 pl-7"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={`${item}-${itemIndex}`}>
                    {renderInlineMarkdown(item)}
                  </li>
                ))}
              </ol>
            );
          }

          return (
            <p
              key={index}
              className={isNovel ? "sm:text-justify" : undefined}
            >
              {block.lines.map((line, lineIndex) => (
                <span key={`${line}-${lineIndex}`}>
                  {lineIndex > 0 && <br />}
                  {renderInlineMarkdown(line)}
                </span>
              ))}
            </p>
          );
        })}
      </div>
    </div>
  );
}
