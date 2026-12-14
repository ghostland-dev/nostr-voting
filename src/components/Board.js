import { GALLERY } from "../data/seeds";
import { levelOf } from "../lib/profile";

export default function Board({ session, profile }) {
  const level = levelOf(profile.xp);
  const ahead = GALLERY.filter((figure) => figure.xp > profile.xp).length;

  return (
    <div>
      <p className="eyebrow">Board</p>
      <h1 className="display mt-2 text-5xl sm:text-6xl">Where your vote stands.</h1>
      <div className="mt-8 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <article className="rank-hero flex h-full flex-col">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em]">Your local rank</p>
          <p className="display mt-4 text-8xl leading-none">{ahead + 1}</p>
          <div className="mt-auto pt-8">
            <p className="text-lg">{session.name}</p>
            <p className="font-mono text-sm text-ink/60">
              {level.current.name} | {profile.xp} XP | {profile.votes === 0 ? "no ballots" : `${profile.votes} ballot${profile.votes > 1 ? "s" : ""}`}
            </p>
          </div>
        </article>
        <article className="poll-card">
          <p className="eyebrow">Opening memory</p>
          <p className="mt-2 text-sm text-ink/60">
            Sample figures, so you can read the scale. They do not vote for you.
          </p>
          <ol className="mt-5">
            {GALLERY.map((figure, index) => (
              <li key={figure.name} className="gallery-row">
                <span className="font-mono text-xs text-ink/40">{String(index + 1).padStart(2, "0")}</span>
                <span className="font-medium">{figure.name}</span>
                <span className="text-sm text-ink/55">{figure.title}</span>
                <span className="font-mono text-sm">{figure.xp} XP</span>
              </li>
            ))}
            <li className="gallery-row is-you">
              <span className="font-mono text-xs">you</span>
              <span className="font-medium">{session.name}</span>
              <span className="text-sm">{level.current.name}</span>
              <span className="font-mono text-sm">{profile.xp} XP</span>
            </li>
          </ol>
        </article>
      </div>
    </div>
  );
}
