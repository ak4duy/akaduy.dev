"use client";

import { useEffect, useMemo, useState } from "react";
import type { BlogPoll as BlogPollData } from "@/lib/blog-posts";

type PollCounts = Record<string, number>;

type BlogPollLabels = {
  vote: string;
  cancel: string;
  votes: string;
  voted: string;
  undo: string;
  loading: string;
  privacy: string;
  privacyLink: string;
  error: string;
};

type BlogPollProps = {
  poll: BlogPollData;
  labels: BlogPollLabels;
  privacyHref: string;
};

const pollsEndpoint = "https://api.akaduy.dev/blog-polls";

function getVoteStorageKey(pollId: string) {
  return `blog-poll:${pollId}:vote`;
}

export function BlogPoll({ poll, labels, privacyHref }: BlogPollProps) {
  const [counts, setCounts] = useState<PollCounts>({});
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [savedVote, setSavedVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalVotes = useMemo(
    () =>
      poll.options.reduce(
        (total, option) => total + (counts[option.id] ?? 0),
        0,
      ),
    [counts, poll.options],
  );

  useEffect(() => {
    setSavedVote(window.localStorage.getItem(getVoteStorageKey(poll.id)));
  }, [poll.id]);

  useEffect(() => {
    let ignored = false;
    const controller = new AbortController();

    async function loadPoll() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${pollsEndpoint}/${encodeURIComponent(poll.id)}`,
          {
            cache: "no-store",
            headers: { accept: "application/json" },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Poll request failed");
        }

        const data = (await response.json()) as {
          counts?: Array<{ optionId: string; votes: number }>;
        };

        if (!ignored) {
          setCounts(
            Object.fromEntries(
              (data.counts ?? []).map((count) => [count.optionId, count.votes]),
            ),
          );
        }
      } catch {
        if (!ignored) {
          setError(labels.error);
        }
      } finally {
        if (!ignored) {
          setLoading(false);
        }
      }
    }

    loadPoll();

    return () => {
      ignored = true;
      controller.abort();
    };
  }, [labels.error, poll.id]);

  async function undoVote() {
    if (!savedVote || submitting) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `${pollsEndpoint}/${encodeURIComponent(poll.id)}`,
        {
          method: "DELETE",
          headers: { accept: "application/json" },
        },
      );

      if (!response.ok) {
        throw new Error("Undo vote request failed");
      }

      const data = (await response.json()) as {
        counts?: Array<{ optionId: string; votes: number }>;
      };

      setCounts(
        Object.fromEntries(
          (data.counts ?? []).map((count) => [count.optionId, count.votes]),
        ),
      );
      setSavedVote(null);
      setSelectedOptionId(null);
      window.localStorage.removeItem(getVoteStorageKey(poll.id));
    } catch {
      setError(labels.error);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitVote(optionId: string | null) {
    if (!optionId || savedVote || submitting) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `${pollsEndpoint}/${encodeURIComponent(poll.id)}`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            "content-type": "application/json",
          },
          body: JSON.stringify({ optionId }),
        },
      );

      if (!response.ok) {
        throw new Error("Vote request failed");
      }

      const data = (await response.json()) as {
        counts?: Array<{ optionId: string; votes: number }>;
      };

      setCounts(
        Object.fromEntries(
          (data.counts ?? []).map((count) => [count.optionId, count.votes]),
        ),
      );
      setSavedVote(optionId);
      window.localStorage.setItem(getVoteStorageKey(poll.id), optionId);
    } catch {
      setError(labels.error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-8 border border-border bg-card p-4 leading-normal">
      <h2 className="text-base font-bold text-title">{poll.question}</h2>

      <div className="mt-3 space-y-2">
        {poll.options.map((option) => {
          const optionVotes = counts[option.id] ?? 0;
          const percentage =
            totalVotes > 0 ? Math.round((optionVotes / totalVotes) * 100) : 0;
          const isSelected =
            savedVote === option.id || selectedOptionId === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSelectedOptionId(option.id)}
              disabled={Boolean(savedVote) || submitting}
              className={`w-full cursor-pointer border text-left ${
                isSelected
                  ? "border-primary text-foreground"
                  : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
              } disabled:cursor-default`}
            >
              <span className="relative block px-3 py-2">
                <span
                  className="absolute inset-y-0 left-0 bg-muted transition-[width] duration-300"
                  style={{ width: `${percentage}%` }}
                  aria-hidden="true"
                />
                <span className="relative flex items-center justify-between gap-4 text-[13px]">
                  <span>{option.label}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {percentage}% · {optionVotes} {labels.votes}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {selectedOptionId && !savedVote && (
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => setSelectedOptionId(null)}
            disabled={submitting}
            className="cursor-pointer border border-border px-4 py-1.5 text-[13px] text-primary hover:underline disabled:opacity-50"
          >
            {labels.cancel}
          </button>
          <button
            type="button"
            onClick={() => submitVote(selectedOptionId)}
            disabled={submitting}
            className="cursor-pointer border border-primary bg-primary px-4 py-1.5 text-[13px] font-bold text-card hover:underline disabled:opacity-50"
          >
            {labels.vote}
          </button>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>
          {loading ? labels.loading : `${totalVotes} ${labels.votes}`}
        </span>
        {savedVote && (
          <span className="flex items-center gap-2">
            <span>{labels.voted}</span>
            <button
              type="button"
              onClick={undoVote}
              disabled={submitting}
              className="cursor-pointer text-primary underline underline-offset-2 hover:no-underline disabled:opacity-50"
            >
              {labels.undo}
            </button>
          </span>
        )}
      </div>

      <p className="mt-3 border-t border-dotted border-border pt-2 text-[11px] text-muted-foreground">
        {labels.privacy}{" "}
        <a
          href={privacyHref}
          className="text-primary underline underline-offset-2 hover:no-underline"
        >
          {labels.privacyLink}
        </a>
      </p>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </section>
  );
}
