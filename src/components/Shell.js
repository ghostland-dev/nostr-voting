import { levelOf } from "../lib/profile";
import { shortKey } from "../lib/nostr";

const LINKS = [
  { id: "hall", label: "Polls" },
  { id: "passport", label: "Passport" },
  { id: "board", label: "Board" },
];

export default function Shell({ session, profile, relay, view, onView, onLeave, children }) {
  const level = levelOf(profile.xp);
  const relayLabel = {
    search: "Seeking relay",
    live: "Relay joined",
    quiet: "Relay quiet",
    offline: "Local chamber",
  }[relay];

  return (
    <div className="shell">
      <header className="mast">
        <div className="flex items-center gap-4">
          <button type="button" className="wordmark" onClick={() => onView("hall")}>
            <span>Chamber</span>
            <small>Nostr</small>
          </button>
          <p className={`relay-pill is-${relay}`}>{relayLabel}</p>
        </div>
        <nav className="flex flex-wrap items-center gap-1">
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              className={`nav-link ${view === link.id || (view === "poll" && link.id === "hall") ? "is-on" : ""}`}
              onClick={() => onView(link.id)}
            >
              {link.label}
            </button>
          ))}
          {session.admin && (
            <button
              type="button"
              className={`nav-link ${view === "community" ? "is-on" : ""}`}
              onClick={() => onView("community")}
            >
              Circle
            </button>
          )}
          {session.admin && (
            <button
              type="button"
              className={`nav-link ${view === "atelier" ? "is-on" : ""}`}
              onClick={() => onView("atelier")}
            >
              Studio
            </button>
          )}
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium">{session.name}</p>
            <p className="font-mono text-[11px] text-ink/50">
              {level.current.name} | {profile.xp} XP
            </p>
          </div>
          <button type="button" className="npub" onClick={() => onLeave()} title={session.npub}>
            {shortKey(session.npub)}
            <span>Leave</span>
          </button>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}
