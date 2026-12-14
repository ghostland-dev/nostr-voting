import { useMemo, useState } from "react";
import { feedbackDraft, inviteDraft, voterRoster } from "../lib/community";
import { shortKey } from "../lib/nostr";
import { Icon } from "./Icons";

function when(seconds) {
  if (!seconds) return "";
  return new Date(seconds * 1000).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export default function Community({ polls, ballots, onDraft }) {
  const people = useMemo(() => voterRoster(polls, ballots), [polls, ballots]);
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = people.filter((person) => {
    if (!needle) return true;
    return (
      person.name.toLowerCase().includes(needle) ||
      person.npub.toLowerCase().includes(needle) ||
      person.votes.some((vote) => vote.title.toLowerCase().includes(needle) || vote.choice.toLowerCase().includes(needle))
    );
  });

  const copyKeys = async (list) => {
    const text = list.map((person) => person.npub).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setNote(list.length === 1 ? "Public key copied." : `${list.length} public keys copied.`);
    } catch {
      setNote(text);
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Circle</p>
          <h1 className="display mt-2 text-5xl sm:text-6xl">People who voted.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/65">
            Each ballot keeps a name, a public key, and a choice. Find them here, invite the same circle again, or ask them for feedback.
          </p>
        </div>
        <p className="font-mono text-sm text-ink/50">{people.length} {people.length === 1 ? "person" : "people"}</p>
      </div>

      {people.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-3">
          <button type="button" className="btn-lime with-icon" onClick={() => onDraft(inviteDraft(people))}>
            <Icon name="link" size={16} />
            Invite the circle again
          </button>
          <button type="button" className="btn-ink with-icon" onClick={() => onDraft(feedbackDraft(people))}>
            <Icon name="studio" size={16} />
            Ask for feedback
          </button>
          <button type="button" className="btn-ghost with-icon" onClick={() => copyKeys(people)}>
            <Icon name="key" size={16} />
            Copy every key
          </button>
        </div>
      )}

      {note && <p className="mb-4 break-all text-sm text-ink/70">{note}</p>}

      {people.length > 0 && (
        <label className="mb-6 block text-sm">
          Find someone
          <input
            className="field mt-2"
            value={query}
            placeholder="Name, key, poll, or choice"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      )}

      {people.length === 0 && (
        <article className="poll-card">
          <p className="text-sm leading-relaxed text-ink/70">
            No signed ballot yet. Sample votes stay out of this circle. When someone seals a choice, their key appears here.
          </p>
        </article>
      )}

      {people.length > 0 && shown.length === 0 && (
        <p className="text-sm text-ink/60">No one matches that search.</p>
      )}

      <div className="grid gap-3">
        {shown.map((person) => (
          <article key={person.pubkey} className="poll-card !p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-medium">{person.name}</h2>
                <p className="mt-1 font-mono text-[11px] text-ink/45">
                  {shortKey(person.npub)} | {person.votes.length} {person.votes.length === 1 ? "ballot" : "ballots"} | {when(person.lastAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-ghost !px-3 !py-2 text-sm" onClick={() => copyKeys([person])}>
                  Copy key
                </button>
                <button type="button" className="btn-ghost !px-3 !py-2 text-sm" onClick={() => onDraft(inviteDraft([person]))}>
                  Invite again
                </button>
              </div>
            </div>
            <ul className="mt-4 grid gap-2">
              {person.votes.map((vote) => (
                <li key={`${vote.pollId}-${vote.createdAt}`} className="text-sm leading-relaxed text-ink/75">
                  <span className="text-ink">{vote.title}</span>
                  {vote.sample ? " (sample)" : ""}
                  {" : "}
                  {vote.choice}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
