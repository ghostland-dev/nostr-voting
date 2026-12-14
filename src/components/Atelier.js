import { useEffect, useState } from "react";
import { nip19 } from "nostr-tools";
import { copyPollInvite } from "../lib/invite";
import { blockedMessage } from "../lib/moderation";
import { isOpen, remainingLabel, tally } from "../lib/polls";

const CATEGORIES = ["Network", "Clients", "Identity", "Rule", "Open"];

const empty = () => ({
  title: "",
  description: "",
  category: "Network",
  days: 3,
  options: ["", ""],
  voters: "",
});

export default function Atelier({ polls, ballots, pubkey, onCreate, onClose, seed }) {
  const [draft, setDraft] = useState(() => (seed?.draft ? { ...empty(), ...seed.draft } : empty()));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    if (!seed?.draft) return;
    setDraft({ ...empty(), ...seed.draft });
    setError("");
  }, [seed]);

  const setOption = (index, value) => {
    const options = draft.options.slice();
    options[index] = value;
    setDraft({ ...draft, options });
  };

  const submit = async (event) => {
    event.preventDefault();
    const options = draft.options.map((label) => label.trim()).filter(Boolean);
    if (draft.title.trim().length < 8 || options.length < 2) {
      setError("A clear title, and at least two choices.");
      return;
    }
    const banned = blockedMessage([draft.title, draft.description, ...options]);
    if (banned) {
      setError(banned);
      return;
    }
    const invited = draft.voters.split(/\s+/).filter(Boolean);
    let voters;
    try {
      voters = invited.map((npub) => {
        const { type, data } = nip19.decode(npub);
        if (type !== "npub") throw new Error();
        return data;
      });
    } catch {
      setError("Each voter must be a valid npub.");
      return;
    }
    setError("");
    setBusy(true);
    await onCreate({
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      voters,
      endsAt: Math.floor(Date.now() / 1000) + draft.days * 86400,
      options: options.map((label, index) => ({ id: `o${index + 1}`, label })),
    });
    setDraft(empty());
    setBusy(false);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <form className="sheet" onSubmit={submit}>
        <p className="eyebrow">Studio</p>
        <h1 className="display mt-2 text-5xl">Open a poll.</h1>
        <label className="mt-6 block text-sm">
          Question
          <input
            className="field mt-2"
            value={draft.title}
            maxLength={140}
            placeholder="The question, in one sentence"
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          />
        </label>
        <label className="mt-4 block text-sm">
          Context
          <textarea
            className="field mt-2 min-h-24"
            value={draft.description}
            maxLength={500}
            placeholder="Why the chamber should decide"
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`chip ${draft.category === category ? "is-on" : ""}`}
              onClick={() => setDraft({ ...draft, category })}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-2">
          {draft.options.map((option, index) => (
            <input
              key={index}
              className="field"
              value={option}
              maxLength={80}
              placeholder={`Choice ${index + 1}`}
              onChange={(event) => setOption(index, event.target.value)}
            />
          ))}
          {draft.options.length < 6 && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setDraft({ ...draft, options: [...draft.options, ""] })}
            >
              Add a choice
            </button>
          )}
        </div>
        <label className="mt-4 block text-sm">
          Invited voters (one npub per line, empty = open to all)
          <span className="mt-1 block text-ink/55">After publishing, copy the invite link and send it to them.</span>
          <textarea
            className="field mt-2 min-h-16 font-mono text-xs"
            value={draft.voters}
            placeholder="npub1…"
            onChange={(event) => setDraft({ ...draft, voters: event.target.value })}
          />
        </label>
        <label className="mt-4 block text-sm">
          Duration
          <select
            className="field mt-2"
            value={draft.days}
            onChange={(event) => setDraft({ ...draft, days: Number(event.target.value) })}
          >
            <option value={1}>1 day</option>
            <option value={3}>3 days</option>
            <option value={7}>7 days</option>
          </select>
        </label>
        {error && <p className="mt-3 text-sm text-copper">{error}</p>}
        <button type="submit" className="btn-lime mt-5 w-full" disabled={busy}>
          {busy ? "Publishing…" : "Publish in the chamber"}
        </button>
      </form>

      <section className="grid content-start gap-3">
        <p className="eyebrow">Already open</p>
        {polls.filter((poll) => isOpen(poll)).map((poll) => {
          const { total } = tally(poll, ballots);
          return (
            <article key={poll.id} className="poll-card !p-4">
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink/45">
                    {poll.category} | {total} {total === 1 ? "vote" : "votes"} | {remainingLabel(poll.endsAt)}
                  </p>
                  <h2 className="mt-1 text-lg font-medium leading-snug">{poll.title}</h2>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    className="btn-ghost !px-3 !py-2 text-sm"
                    onClick={async () => {
                      const { copied } = await copyPollInvite(poll.id);
                      setCopiedId(copied ? poll.id : "");
                    }}
                  >
                    {copiedId === poll.id ? "Link copied" : "Copy link"}
                  </button>
                  {poll.author === pubkey && (
                    <button type="button" className="btn-ghost !px-3 !py-2 text-sm" onClick={() => onClose(poll)}>
                      Close
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
