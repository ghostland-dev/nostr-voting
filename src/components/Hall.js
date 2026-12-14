import { useState } from "react";
import { Bars } from "./Bits";
import { Icon } from "./Icons";
import { copyPollInvite } from "../lib/invite";
import { levelOf, questsFor } from "../lib/profile";
import { choiceOf, isOpen, remainingLabel, tally } from "../lib/polls";

function Share({ id }) {
  const [label, setLabel] = useState("Invite");
  return (
    <button
      type="button"
      className="btn-ghost with-icon !px-3 !py-2 text-sm"
      onClick={async () => {
        const { copied, link } = await copyPollInvite(id);
        setLabel(copied ? "Copied" : "Copy failed");
        if (!copied) window.prompt("Copy this invite link", link);
      }}
    >
      <Icon name="link" size={14} />
      {label}
    </button>
  );
}

function Card({ poll, ballots, onOpen, featured, pubkey }) {
  const { total } = tally(poll, ballots);
  const open = isOpen(poll);
  const mine = choiceOf(poll.id, pubkey, ballots);
  return (
    <article className={`poll-card flex h-full flex-col ${featured ? "is-featured" : ""}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">{poll.category}</p>
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink/50">
          {open ? remainingLabel(poll.endsAt) : "Archive"}
        </p>
      </div>
      <h2 className={`display mt-3 ${featured ? "text-4xl sm:text-5xl" : "text-2xl"}`}>{poll.title}</h2>
      {featured && <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/70">{poll.description}</p>}
      <div className="mt-5">
        <Bars poll={poll} ballots={ballots} />
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <p className="font-mono text-xs text-ink/50">
          {poll.seed ? "Sample | " : ""}
          {total} votes | {poll.authorName}
        </p>
        <div className="flex flex-wrap gap-2">
          <Share id={poll.id} />
          <button type="button" className="btn-ink with-icon !px-4 !py-2 text-sm" onClick={() => onOpen(poll.id)}>
            <Icon name={mine ? "seal" : "vote"} size={14} />
            {mine ? "See my seal" : open ? "Vote" : "Archive"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Hall({ polls, ballots, onOpen, pubkey, profile }) {
  const live = polls.filter((poll) => !poll.seed);
  const samples = polls.filter((poll) => poll.seed);
  const open = live.filter((poll) => isOpen(poll));
  const closed = live.filter((poll) => !isOpen(poll));
  const [hero, ...rest] = open;
  const level = profile ? levelOf(profile.xp) : null;
  const nextQuest = profile ? questsFor(profile).find((quest) => !quest.done) : null;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Today</p>
          <h1 className="display mt-2 text-5xl sm:text-6xl">The polls of the moment.</h1>
        </div>
        <div className="grid max-w-sm gap-3">
          {level && (
            <p className="quest-chip">
              <Icon name="award" size={15} />
              {level.current.name}
              {level.next ? ` | ${level.remain} XP to ${level.next.name}` : ""}
            </p>
          )}
          {nextQuest && (
            <p className="text-sm leading-relaxed text-ink/65">
              Next mark: {nextQuest.label}. {nextQuest.detail}.
            </p>
          )}
        </div>
      </div>

      {!hero && (
        <p className="max-w-xl text-sm leading-relaxed text-ink/65">
          No relay poll is open yet. A steward can publish one from the studio.
          The samples further down live in this browser. They are not relay results.
        </p>
      )}

      {hero && (
        <div className="grid items-stretch gap-4 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Card poll={hero} ballots={ballots} onOpen={onOpen} pubkey={pubkey} featured />
          </div>
          <div className="grid gap-4 lg:col-span-2">
            {rest.slice(0, 2).map((poll) => (
              <Card key={poll.id} poll={poll} ballots={ballots} onOpen={onOpen} pubkey={pubkey} />
            ))}
          </div>
        </div>
      )}

      {rest.length > 2 && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {rest.slice(2).map((poll) => (
            <Card key={poll.id} poll={poll} ballots={ballots} onOpen={onOpen} pubkey={pubkey} />
          ))}
        </div>
      )}

      {closed.length > 0 && (
        <section className="mt-10">
          <p className="eyebrow">Archive</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {closed.map((poll) => (
              <Card key={poll.id} poll={poll} ballots={ballots} onOpen={onOpen} pubkey={pubkey} />
            ))}
          </div>
        </section>
      )}

      {samples.length > 0 && (
        <section className="mt-10">
          <p className="eyebrow">Built-in samples</p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/65">
            These polls and their votes live in this browser. They are not relay results, and they are not mixed into a published tally.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {samples.map((poll) => (
              <Card key={poll.id} poll={poll} ballots={ballots} onOpen={onOpen} pubkey={pubkey} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
