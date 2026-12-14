import { useState } from "react";
import { Bars } from "./Bits";
import { copyPollInvite } from "../lib/invite";
import { Icon } from "./Icons";
import { choiceOf, isOpen, remainingLabel, tally } from "../lib/polls";

export default function PollRoom({ poll, ballots, pubkey, onBack, onVote }) {
  const mine = choiceOf(poll.id, pubkey, ballots);
  const open = isOpen(poll);
  const invited = !poll.voters?.length || poll.voters.includes(pubkey);
  const { total } = tally(poll, ballots);
  const [picked, setPicked] = useState(mine?.optionId || "");
  const [busy, setBusy] = useState(false);
  const [inviteNote, setInviteNote] = useState("");

  const share = async () => {
    const { link, copied } = await copyPollInvite(poll.id);
    setInviteNote(copied ? "Invite link copied." : link);
  };

  const seal = async () => {
    if (!picked || mine || !open || !invited || busy) return;
    setBusy(true);
    await onVote(poll, picked);
    setBusy(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <article className="poll-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="text-sm text-ink/55" onClick={onBack}>
            ← All polls
          </button>
          <button type="button" className="btn-lime with-icon !px-3 !py-2 text-sm" onClick={share}>
            <Icon name="link" size={14} />
            Copy invite link
          </button>
        </div>
        {inviteNote && <p className="mt-3 break-all text-sm text-ink/70">{inviteNote}</p>}
        <p className="mt-2 text-xs leading-relaxed text-ink/50">
          Send the link outside the chamber. The voter creates a key before the poll opens.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <p className="eyebrow">{poll.category}</p>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink/45">
            {open ? remainingLabel(poll.endsAt) : "Closed"} | {total} votes
          </p>
        </div>
        <h1 className="display mt-4 text-4xl sm:text-6xl">{poll.title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/70">{poll.description}</p>

        <div className="mt-8 grid gap-3">
          {poll.options.map((option, index) => {
            const selected = picked === option.id;
            const owned = mine?.optionId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                className={`option ${selected ? "is-picked" : ""} ${owned ? "is-mine" : ""}`}
                disabled={!open || !invited || Boolean(mine)}
                onClick={() => setPicked(option.id)}
              >
                <span className="font-mono text-xs text-ink/40">{String(index + 1).padStart(2, "0")}</span>
                <span className="text-left text-lg">{option.label}</span>
                {owned && <em>Your seal</em>}
              </button>
            );
          })}
        </div>

        {open && !mine && !invited && (
          <p className="mt-6 rounded-2xl border border-copper px-4 py-3 text-sm text-copper">
            Your key is not on the voter list for this poll.
          </p>
        )}
        {open && !mine && invited && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink/60">Sealing is final for this key.</p>
            <button type="button" className="btn-lime with-icon" disabled={!picked || busy} onClick={seal}>
              <Icon name="seal" size={16} />
              {busy ? "Signing…" : "Seal this choice"}
            </button>
          </div>
        )}
        {mine && (
          <p className="mt-6 rounded-2xl bg-lime/70 px-4 py-3 text-sm">
            Ballot sealed. Your vote counts once, and it is already in the tally.
          </p>
        )}
        {!open && !mine && (
          <p className="mt-6 text-sm text-ink/60">This poll is closed. The chamber keeps the tally.</p>
        )}
      </article>

      <aside className="poll-card h-fit">
        <p className="eyebrow">Tally</p>
        <p className="display mt-3 text-5xl">{total}</p>
        <p className="text-sm text-ink/55">votes kept, one per key, all readable</p>
        <div className="mt-6">
          <Bars poll={poll} ballots={ballots} emphasize={mine?.optionId} />
        </div>
        <p className="mt-6 text-xs leading-relaxed text-ink/50">
          Proposed by {poll.authorName}.
          {poll.seed
            ? " This poll and its opening votes are a local sample. They are not a relay result."
            : " Your ballot is a signed message. The relay can show your key, your name, and your choice."}
        </p>
      </aside>
    </div>
  );
}
