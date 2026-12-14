import { LEVELS, levelOf, progressOf, questsFor } from "../lib/profile";
import { shortKey } from "../lib/nostr";
import { Ring } from "./Bits";
import { BADGE_ICONS, Icon } from "./Icons";

export default function Passport({ session, profile }) {
  const level = levelOf(profile.xp);
  const quests = questsFor(profile);
  const marks = progressOf(profile);
  const done = quests.filter((quest) => quest.done).length;
  const ownedCount = marks.filter((mark) => mark.ratio === 1).length;

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="passport">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-lime">Chamber passport</p>
        <h1 className="display mt-4 text-5xl text-paper">{session.name}</h1>
        <p className="mt-3 font-mono text-xs text-paper/70">{shortKey(session.npub)}</p>
        <div className="mt-8 flex items-center gap-5">
          <div className="relative h-28 w-28">
            <Ring ratio={level.ratio} />
            <span className={`absolute inset-0 grid place-items-center font-display text-paper ${profile.xp >= 1000 ? "text-xl" : "text-2xl"}`}>
              {profile.xp}
            </span>
          </div>
          <div>
            <p className="font-display text-3xl text-lime">{level.current.name}</p>
            <p className="mt-1 text-sm text-paper/70">
              {level.next ? `${level.remain} XP until ${level.next.name}` : "Last rank of the chamber"}
            </p>
            <div className="xp-track mt-3 !bg-white/15">
              <span className="!bg-lime" style={{ width: `${Math.round(level.ratio * 100)}%` }} />
            </div>
          </div>
        </div>
        <ol className="rank-path">
          {LEVELS.map((rank) => (
            <li key={rank.name} className={profile.xp >= rank.min ? "is-on" : ""}>
              {rank.name}
            </li>
          ))}
        </ol>
        <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
          {[
            [profile.votes, "Ballots"],
            [profile.streak, "Streak"],
            [profile.pollsCreated, "Polls"],
          ].map(([value, label]) => (
            <div key={label}>
              <dt className="font-display text-3xl">{value}</dt>
              <dd className="text-xs uppercase tracking-wider text-paper/60">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-4">
        <section className="poll-card">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">Quests</p>
              <h2 className="display mt-2 text-4xl">Still to do.</h2>
            </div>
            <p className="font-mono text-sm">{done}/{quests.length}</p>
          </div>
          <ul className="mt-5 grid gap-2">
            {quests.map((quest) => (
              <li key={quest.id} className={`quest ${quest.done ? "is-done" : ""}`}>
                <Icon name={quest.done ? "check" : "open"} size={16} />
                <span>
                  {quest.label}
                  <small className="mt-1 block text-ink/45">{quest.current}/{quest.goal}</small>
                </span>
                <em>{quest.detail}</em>
              </li>
            ))}
          </ul>
        </section>
        <section className="poll-card">
          <div className="flex items-end justify-between">
            <p className="eyebrow">Badges</p>
            <p className="font-mono text-sm">{ownedCount}/{marks.length}</p>
          </div>
          <ul className="badge-grid">
            {marks.map((badge) => {
              const owned = badge.ratio === 1;
              return (
                <li key={badge.id} className={`badge ${owned ? "is-owned" : ""}`}>
                  <span className="badge-mark"><Icon name={BADGE_ICONS[badge.id]} size={16} /></span>
                  <strong>{badge.name}</strong>
                  <p className="badge-hint">{badge.hint}</p>
                  <span className="xp-track" aria-hidden="true">
                    <span style={{ width: `${Math.round(badge.ratio * 100)}%` }} />
                  </span>
                  <p className="badge-count font-mono">{badge.current}/{badge.goal}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
