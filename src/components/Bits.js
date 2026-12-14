import { percent, tally } from "../lib/polls";
import { Icon } from "./Icons";

export function Bars({ poll, ballots, emphasize }) {
  const { counts, total } = tally(poll, ballots);
  return (
    <ul className="space-y-3">
      {poll.options.map((option) => {
        const value = percent(counts[option.id] || 0, total);
        const hot = emphasize === option.id;
        return (
          <li key={option.id}>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className={hot ? "font-medium" : ""}>{option.label}</span>
              <span className="font-mono text-xs text-ink/60">{value}%</span>
            </div>
            <div className="bar" aria-hidden="true">
              <span className={hot ? "is-hot" : ""} style={{ width: `${value}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Ring({ ratio }) {
  const radius = 42;
  const turn = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
      <circle cx="50" cy="50" r={radius} className="ring-track" />
      <circle
        cx="50" cy="50" r={radius}
        className="ring-value"
        strokeDasharray={`${turn * ratio} ${turn}`}
      />
    </svg>
  );
}

export function Flourish({ option, gained }) {
  return (
    <div className="flourish" role="status">
      {Array.from({ length: 14 }, (_, index) => (
        <i key={index} className={`speck speck-${index + 1}`} />
      ))}
      <div className="seal">
        <p className="with-icon justify-center font-mono text-[11px] uppercase tracking-[0.22em] text-olive/70">
          <Icon name="seal" size={14} />
          Seal set
        </p>
        <strong className="mt-2 block font-display text-4xl leading-none">{option}</strong>
        <span className="mt-4 inline-block rounded-full bg-lime px-3 py-1 font-mono text-sm text-olive">
          +{gained} XP
        </span>
      </div>
    </div>
  );
}
