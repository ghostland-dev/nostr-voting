import { useMemo } from "react";
import { displayName, voterRoster } from "../lib/community";
import { shortKey } from "../lib/nostr";
import { levelOf } from "../lib/profile";

export default function Board({ session, profile, polls, ballots }) {
  const level = levelOf(profile.xp);
  const rows = useMemo(() => {
    const people = voterRoster(polls, ballots);
    const known = people.some((person) => person.pubkey === session.pk);
    const list = known
      ? people
      : [{ pubkey: session.pk, name: session.name, npub: session.npub, votes: [] }, ...people];
    return list
      .slice()
      .sort((a, b) => b.votes.length - a.votes.length || a.name.localeCompare(b.name))
      .map((person, index) => ({ ...person, rank: index + 1 }));
  }, [polls, ballots, session]);
  const me = rows.find((row) => row.pubkey === session.pk);

  return (
    <div>
      <p className="eyebrow">Board</p>
      <h1 className="display mt-2 text-5xl sm:text-6xl">Where your vote stands.</h1>
      <div className="mt-8 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <article className="rank-hero flex h-full flex-col">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em]">Your rank</p>
          <p className="display rank-figure mt-4">{me ? me.rank : rows.length}</p>
          <div className="mt-auto pt-8">
            <p className="text-lg">{session.name}</p>
            <p className="font-mono text-sm text-ink/60">
              {level.current.name} | {me ? me.votes.length : 0} real {me && me.votes.length === 1 ? "ballot" : "ballots"}
            </p>
          </div>
        </article>
        <article className="poll-card">
          <p className="eyebrow">Signed ballots</p>
          <p className="mt-2 text-sm text-ink/60">
            Ranked by real choices sealed on the relays. No sample names, no invented scores.
          </p>
          <ol className="mt-5">
            {rows.map((person) => {
              const label = displayName(person, session);
              const key = shortKey(person.npub);
              return (
                <li key={person.pubkey} className={`gallery-row ${person.pubkey === session.pk ? "is-you" : ""}`}>
                  <span className="font-mono text-xs text-ink/40">{String(person.rank).padStart(2, "0")}</span>
                  <span className="truncate font-medium">{label}</span>
                  <span className="truncate text-sm text-ink/55">{label === key ? "" : key}</span>
                  <span className="font-mono text-sm">{person.votes.length}</span>
                </li>
              );
            })}
          </ol>
        </article>
      </div>
    </div>
  );
}
