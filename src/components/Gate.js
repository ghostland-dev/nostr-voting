import { useEffect, useState } from "react";
import { readPollId } from "../lib/invite";
import Credit from "./Credit";
import { Icon } from "./Icons";
import { blockedMessage } from "../lib/moderation";
import {
  createIdentity,
  hasSigner,
  identityFromExtension,
  identityFromSecret,
  readSecret,
  shortKey,
  signerInstall,
} from "../lib/nostr";

const RETURN_KEY = "nv-chamber-signer-name";

export default function Gate({ onEnter }) {
  const [step, setStep] = useState(() => (sessionStorage.getItem(RETURN_KEY) ? "signer" : "home"));
  const [name, setName] = useState(() => sessionStorage.getItem(RETURN_KEY) || "");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(null);
  const [copied, setCopied] = useState(false);
  const [asking, setAsking] = useState(false);
  const [signerReady, setSignerReady] = useState(hasSigner);
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const look = () => setSignerReady(hasSigner());
    window.addEventListener("focus", look);
    document.addEventListener("visibilitychange", look);
    return () => {
      window.removeEventListener("focus", look);
      document.removeEventListener("visibilitychange", look);
    };
  }, []);

  const readyName = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("A short name is enough. Two letters, then we can continue.");
      return "";
    }
    const banned = blockedMessage([trimmed]);
    if (banned) {
      setError(banned);
      return "";
    }
    setError("");
    return trimmed;
  };

  const begin = (admin) => {
    const trimmed = readyName();
    if (!trimmed) return;
    const identity = createIdentity();
    sessionStorage.removeItem(RETURN_KEY);
    setDraft({ ...identity, name: trimmed, admin: admin || identity.admin });
    setStep("reveal");
  };

  const extension = async () => {
    const trimmed = readyName();
    if (!trimmed) return;
    if (!hasSigner()) {
      setError(step === "signer"
        ? "Still no signer in this browser. Finish installing it, refresh if you need to, or let us make the key."
        : "");
      setStep("signer");
      return;
    }
    setAsking(true);
    try {
      const identity = await identityFromExtension();
      sessionStorage.removeItem(RETURN_KEY);
      onEnter({ ...identity, name: trimmed });
    } catch {
      setAsking(false);
      setError("The signer closed the request. You can ask again, or we can make a key here.");
      setStep("signer");
    }
  };

  const openInstall = () => {
    sessionStorage.setItem(RETURN_KEY, name.trim());
    window.open(signerInstall().href, "_blank", "noopener,noreferrer");
  };

  const login = () => {
    try {
      const trimmed = name.trim();
      const banned = blockedMessage([trimmed]);
      if (banned) {
        setError(banned);
        return;
      }
      const identity = identityFromSecret(readSecret(secret));
      onEnter({ ...identity, name: trimmed || "Voter", admin: identity.admin });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="gate">
      <section className="gate-poster">
        <div className="poster-meta">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">Nostr | voting chamber</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/50">nos.lol | damus</p>
        </div>
        <svg className="sky" viewBox="0 0 680 250" fill="none" aria-hidden="true">
          <path id="relay-path" d="M70 170 L200 78 L350 142 L520 58 L620 128" stroke="rgba(223,242,90,0.55)" strokeWidth="1.4" />
          <path d="M200 78 L290 198 L455 186 L520 58" stroke="rgba(244,239,228,0.28)" strokeWidth="1.4" />
          <circle className="sky-node" cx="70" cy="170" r="7" fill="#dff25a" />
          <circle className="sky-node" cx="200" cy="78" r="5" fill="#f4efe4" style={{ animationDelay: "0.4s" }} />
          <circle className="sky-node" cx="350" cy="142" r="10" fill="#dff25a" style={{ animationDelay: "0.8s" }} />
          <circle className="sky-node" cx="520" cy="58" r="6" fill="#c56a3a" style={{ animationDelay: "1.1s" }} />
          <circle className="sky-node" cx="620" cy="128" r="4" fill="#f4efe4" style={{ animationDelay: "1.5s" }} />
          <circle className="sky-node" cx="290" cy="198" r="5" fill="#f4efe4" style={{ animationDelay: "0.6s" }} />
          <circle className="sky-node" cx="455" cy="186" r="7" fill="#dff25a" style={{ animationDelay: "1.3s" }} />
          {!calm && (
            <circle r="4.5" fill="#dff25a">
              <animateMotion dur="8s" repeatCount="indefinite" path="M70 170 L200 78 L350 142 L520 58 L620 128" />
            </circle>
          )}
        </svg>
        <div>
        <h1 className="display max-w-xl text-5xl text-paper sm:text-7xl">
          The poll, <span className="italic text-lime">signed.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/80">
          Every ballot is a signed message on a Nostr relay. There is no blockchain.
          The tally shows counts. It does not show who chose what.
        </p>
        <dl className="gate-facts mt-10 max-w-lg">
          {[
            ["01", "Signed", "message"],
            ["02", "Public", "key"],
            ["03", "No", "blockchain"],
          ].map(([index, title, detail]) => (
            <div key={index} className="rounded-2xl border border-white/10 px-3 py-3">
              <dt className="font-mono text-[11px] text-lime">{index}</dt>
              <dd className="mt-2 font-display text-xl leading-none">{title}</dd>
              <dd className="mt-1 text-sm text-paper/70">{detail}</dd>
            </div>
          ))}
        </dl>
        </div>
      </section>

      <section className="gate-form">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/40">Open hall | this browser</p>
        {step === "home" && (
          <div className="rise mx-auto w-full max-w-md">
            <p className="eyebrow">{readPollId() ? "Invite" : "Enter"}</p>
            <h2 className="display mt-3 text-5xl">
              {readPollId() ? "Create your key to vote." : "Your place in the chamber."}
            </h2>
            {readPollId() && (
              <ol className="steps">
                <li className="step"><b>1</b><span>Create a key. This is your account in the chamber.</span></li>
                <li className="step"><b>2</b><span>Save the nsec somewhere you will find. It is how you come back.</span></li>
                <li className="step"><b>3</b><span>The poll opens, and you seal one choice.</span></li>
              </ol>
            )}
            <label className="mt-8 block text-sm" htmlFor="chamber-name">
              Chamber name
              <input
                id="chamber-name"
                className="field mt-2"
                value={name}
                maxLength={32}
                placeholder="For example, Sable"
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            {error && <p className="mt-3 text-sm text-copper">{error}</p>}
            <div className="mt-6 grid gap-3">
              {signerReady && (
                <button type="button" className="btn-lime with-icon" disabled={asking} onClick={extension}>
                  <Icon name="seal" size={16} />
                  {asking ? "Asking your signer…" : "Continue with my signer"}
                </button>
              )}
              <button type="button" className={`${signerReady ? "btn-ghost" : "btn-lime"} with-icon`} onClick={() => begin(false)}>
                <Icon name="key" size={16} />
                {readPollId() ? "Create my key" : "Create a key and vote"}
              </button>
              {!readPollId() && (
                <button type="button" className="btn-ink with-icon" onClick={() => begin(true)}>
                  <Icon name="studio" size={16} />
                  Create a steward key
                </button>
              )}
              <button type="button" className="btn-ghost with-icon" onClick={() => { setError(""); setStep("login"); }}>
                <Icon name="seal" size={16} />
                I already have a key
              </button>
              {!signerReady && (
                <button type="button" className="btn-ghost with-icon" onClick={extension}>
                  <Icon name="key" size={16} />
                  Use a signer extension
                </button>
              )}
            </div>
            <p className="mt-6 text-sm leading-relaxed text-ink/60">
              {signerReady
                ? "Your signer is already here. It keeps the secret, and the chamber only asks it to sign."
                : "No add-on yet? We can make a key in this tab. Save it before you close the page. A signer extension is welcome too, and we will show you where to get one."}
            </p>
          </div>
        )}

        {step === "signer" && (
          <div className="rise mx-auto w-full max-w-md">
            <button type="button" className="text-sm text-ink/60" onClick={() => { setError(""); setStep("home"); }}>
              ← Back
            </button>
            <p className="eyebrow mt-4">Signer</p>
            <h2 className="display mt-3 text-5xl">We'll get you in.</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">
              This browser does not have a signer yet. A signer is a small add-on that keeps your key outside the page.
              You can install one, or we can make a key for you right here.
            </p>
            {error && <p className="mt-3 text-sm text-copper">{error}</p>}
            <div className="mt-6 grid gap-3">
              <button type="button" className="btn-lime with-icon" onClick={() => begin(false)}>
                <Icon name="key" size={16} />
                Make a key for me
              </button>
              <button type="button" className="btn-ink with-icon" onClick={openInstall}>
                <Icon name="link" size={16} />
                Install {signerInstall().name}
              </button>
              <button type="button" className="btn-ghost with-icon" disabled={asking} onClick={extension}>
                <Icon name="seal" size={16} />
                {asking ? "Asking your signer…" : "I installed it. Try again."}
              </button>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-ink/60">
              Alby opens in a new tab. When it is installed, come back here and try again.
              If the signer still does not appear, refresh this page. Your name stays filled in.
              nos2x works too, if you already prefer it.
            </p>
          </div>
        )}

        {step === "login" && (
          <div className="rise mx-auto w-full max-w-md">
            <button type="button" className="text-sm text-ink/60" onClick={() => setStep("home")}>
              ← Back
            </button>
            <h2 className="display mt-4 text-5xl">Use an existing key.</h2>
            <label className="mt-8 block text-sm" htmlFor="chamber-secret">
              Secret key
              <textarea
                id="chamber-secret"
                className="field mt-2 min-h-28 font-mono text-sm"
                value={secret}
                placeholder="nsec1… or a hex secret"
                onChange={(event) => setSecret(event.target.value)}
              />
            </label>
            <label className="mt-4 block text-sm" htmlFor="login-name">
              Display name
              <input
                id="login-name"
                className="field mt-2"
                value={name}
                maxLength={32}
                placeholder="The name the chamber will see"
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            {error && <p className="mt-3 text-sm text-copper">{error}</p>}
            <button type="button" className="btn-lime mt-6 w-full" onClick={login}>
              Enter
            </button>
          </div>
        )}

        {step === "reveal" && draft && (
          <div className="rise mx-auto w-full max-w-md">
            <p className="eyebrow">Ceremony</p>
            <h2 className="display mt-3 text-5xl">Keep this key.</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">
              This is yours. Copy it somewhere you will find later.
              Nobody else can recover it, and it leaves when you close the tab.
              {draft.admin ? " It also opens the studio." : ""}
            </p>
            <div className="mt-6 rounded-3xl bg-olive p-5 text-paper">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">nsec</p>
              <p className="mt-3 break-all font-mono text-sm leading-relaxed">{draft.nsec}</p>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">npub</p>
              <p className="mt-2 font-mono text-xs text-paper/80">{shortKey(draft.npub)}</p>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                className="btn-ink flex-1"
                onClick={() => {
                  navigator.clipboard.writeText(draft.nsec);
                  setCopied(true);
                }}
              >
                {copied ? "Key copied" : "Copy the key"}
              </button>
              <button type="button" className="btn-lime flex-1" onClick={() => onEnter(draft)}>
                Enter
              </button>
            </div>
          </div>
        )}
        <div>
          <p className="text-xs leading-relaxed text-ink/40">A key is counted once. The ballot is pseudonymous. Only real relay ballots are counted.</p>
          <Credit />
        </div>
      </section>
    </main>
  );
}
