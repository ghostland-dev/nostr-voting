import { levelOf } from "../lib/profile";
import { shortKey } from "../lib/nostr";
import Credit from "./Credit";
import { Icon } from "./Icons";

const LINKS = [
  { id: "hall", label: "Polls", icon: "polls" },
  { id: "passport", label: "Passport", icon: "passport" },
  { id: "board", label: "Board", icon: "board" },
];

export default function Shell({ session, profile, relay, view, onView, onLeave, children }) {
  const level = levelOf(profile.xp);
  const relayLabel = {
    search: "Seeking relay",
    live: "Relay joined",
    quiet: "Relay quiet",
    offline: "Local chamber",
  }[relay];

  const navItem = (id, label, icon, on) => (
    <button
      key={id}
      type="button"
      className={`nav-link ${on ? "is-on" : ""}`}
      aria-label={label}
      onClick={() => onView(id)}
    >
      <Icon name={icon} size={16} />
      <span className="nav-label">{label}</span>
    </button>
  );

  return (
    <div className="shell">
      <header className="mast">
        <div className="brand">
          <button type="button" className="wordmark" onClick={() => onView("hall")}>
            <span>Chamber</span>
            <small>Nostr</small>
          </button>
          <p className={`relay-pill is-${relay}`}>{relayLabel}</p>
        </div>
        <nav className="mast-nav" aria-label="Chamber">
          {LINKS.map((link) => navItem(
            link.id,
            link.label,
            link.icon,
            view === link.id || (view === "poll" && link.id === "hall")
          ))}
          {session.admin && navItem("community", "Circle", "circle", view === "community")}
          {session.admin && navItem("atelier", "Studio", "studio", view === "atelier")}
        </nav>
        <div className="identity">
          <div className="rank-chip text-right">
            <p className="truncate text-sm font-medium">{session.name}</p>
            <p className="font-mono text-[11px] text-ink/50">
              {level.current.name} | {profile.xp} XP
              {profile.streak > 0 ? ` | ${profile.streak}d` : ""}
            </p>
            <div className="xp-track" aria-hidden="true">
              <span style={{ width: `${Math.round(level.ratio * 100)}%` }} />
            </div>
          </div>
          <button type="button" className="npub" onClick={() => onLeave()} title={session.npub}>
            <span className="npub-name">{session.name}</span>
            <span className="npub-key">{shortKey(session.npub)}</span>
            <span className="npub-leave">Leave</span>
          </button>
        </div>
      </header>
      <main key={view} className="rise mx-auto w-full min-w-0 max-w-6xl px-4 py-8 sm:px-6">{children}</main>
      <Credit />
    </div>
  );
}
