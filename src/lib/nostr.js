import { blockedText } from "./moderation";
import {
  SimplePool,
  generatePrivateKey,
  getEventHash,
  getPublicKey,
  nip19,
  signEvent,
} from "nostr-tools";

export const RELAYS = ["wss://nos.lol", "wss://relay.damus.io", "wss://relay.nostr.band"];
export const STEWARD =
  "1def1db5109e5bff45946798db3eff01e99b442c2493e05115ec6bc36587ad8a";

const pool = new SimplePool();

export function identityFromSecret(secret) {
  const sk = secret.trim();
  const pk = getPublicKey(sk);
  return {
    sk,
    pk,
    npub: nip19.npubEncode(pk),
    nsec: nip19.nsecEncode(sk),
    admin: pk === STEWARD,
  };
}

export function createIdentity() {
  return identityFromSecret(generatePrivateKey());
}

export function readSecret(input) {
  const value = input.trim();
  if (!value) throw new Error("Paste the key you saved, and we will open the door.");
  if (value.startsWith("nsec")) {
    const decoded = nip19.decode(value);
    if (decoded.type !== "nsec" || typeof decoded.data !== "string") {
      throw new Error("This nsec could not be read. Copy it again, with nothing extra around it.");
    }
    return decoded.data;
  }
  if (/^[0-9a-f]{64}$/i.test(value)) return value.toLowerCase();
  throw new Error("That does not look like a saved key yet. Paste the nsec you copied.");
}

async function signed(sk, pk, tags, content) {
  const event = {
    kind: 1,
    pubkey: pk,
    created_at: Math.floor(Date.now() / 1000),
    tags,
    content,
  };
  event.id = getEventHash(event);
  if (!sk) {
    if (!window.nostr?.signEvent) throw new Error("Your signer did not answer. Open it, then try once more.");
    return window.nostr.signEvent(event);
  }
  event.sig = signEvent(event, sk);
  return event;
}

export function hasSigner() {
  return Boolean(typeof window !== "undefined" && window.nostr?.getPublicKey);
}

export function signerInstall() {
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  if (/Firefox\//.test(ua)) {
    return { name: "Alby", href: "https://addons.mozilla.org/firefox/addon/alby/" };
  }
  if (/Chrome|Chromium|Edg\//.test(ua)) {
    return {
      name: "Alby",
      href: "https://chromewebstore.google.com/detail/alby-bitcoin-wallet-for-l/iokeahhehimjnekafflcihljlcjccdbe",
    };
  }
  return { name: "Alby", href: "https://getalby.com/alby-extension" };
}

export async function identityFromExtension() {
  if (!window.nostr?.getPublicKey) {
    throw new Error("No signer in this browser yet.");
  }
  const pk = await window.nostr.getPublicKey();
  return {
    pk,
    npub: nip19.npubEncode(pk),
    external: true,
    admin: pk === STEWARD,
  };
}

export async function sealPoll(sk, pk, draft) {
  const event = await signed(
    sk,
    pk,
    [
      ["t", "nostr-voting"],
      ["t", "poll"],
    ],
    JSON.stringify({
      app: "nostr-voting",
      type: "poll",
      title: draft.title,
      description: draft.description,
      category: draft.category,
      authorName: draft.authorName,
      endsAt: draft.endsAt,
      options: draft.options,
      voters: draft.voters,
    })
  );
  return {
    event,
    poll: {
      id: event.id,
      title: draft.title,
      description: draft.description,
      category: draft.category,
      authorName: draft.authorName,
      author: pk,
      createdAt: event.created_at,
      endsAt: draft.endsAt,
      options: draft.options,
      voters: draft.voters,
    },
  };
}

export async function sealBallot(sk, pk, ballot) {
  const event = await signed(
    sk,
    pk,
    [
      ["t", "nostr-voting"],
      ["t", "ballot"],
      ["e", ballot.pollId],
    ],
    JSON.stringify({
      app: "nostr-voting",
      type: "ballot",
      pollId: ballot.pollId,
      optionId: ballot.optionId,
    })
  );
  return { ...ballot, id: event.id, createdAt: event.created_at, event };
}

export async function sealClose(sk, pk, pollId) {
  return signed(
    sk,
    pk,
    [
      ["t", "nostr-voting"],
      ["t", "close"],
      ["e", pollId],
    ],
    JSON.stringify({ app: "nostr-voting", type: "close", pollId })
  );
}

export function interpret(event) {
  let data;
  try {
    data = JSON.parse(event.content);
  } catch {
    return null;
  }
  if (!data || data.app !== "nostr-voting") return null;
  if (data.type === "poll" && data.title && Array.isArray(data.options)) {
    const labels = data.options.map((option) => option && option.label);
    if (blockedText([data.title, data.description, data.authorName, ...labels].join(" "))) return null;
    return {
      type: "poll",
      poll: {
        id: event.id,
        title: String(data.title).slice(0, 160),
        description: String(data.description || "").slice(0, 600),
        category: String(data.category || "Chamber").slice(0, 32),
        authorName: String(data.authorName || "Unnamed").slice(0, 40),
        author: event.pubkey,
        voters: Array.isArray(data.voters) ? data.voters.map(String) : [],
        createdAt: event.created_at,
        endsAt: Number(data.endsAt) || event.created_at + 86400 * 3,
        options: data.options
          .filter((option) => option && option.id && option.label)
          .slice(0, 6)
          .map((option) => ({
            id: String(option.id).slice(0, 24),
            label: String(option.label).slice(0, 80),
          })),
      },
    };
  }
  if (data.type === "ballot" && data.pollId && data.optionId) {
    return {
      type: "ballot",
      ballot: {
        id: event.id,
        pollId: String(data.pollId),
        optionId: String(data.optionId),
        pubkey: event.pubkey,
        name: "Voter",
        createdAt: event.created_at,
      },
    };
  }
  if (data.type === "close" && data.pollId) {
    return { type: "close", pollId: String(data.pollId), by: event.pubkey };
  }
  return null;
}

export async function pullChamber() {
  const events = await Promise.race([
    pool.list(RELAYS, [{ kinds: [1], "#t": ["nostr-voting"], limit: 200 }]),
    new Promise((resolve) => setTimeout(() => resolve([]), 7000)),
  ]);
  return events.map(interpret).filter(Boolean);
}

export function pushEvent(event) {
  const pubs = pool.publish(RELAYS, event);
  return new Promise((resolve) => {
    if (!pubs.length) {
      resolve(false);
      return;
    }
    let pending = pubs.length;
    let accepted = false;
    const finish = (ok) => {
      pending -= 1;
      if (ok) accepted = true;
      if (pending <= 0) resolve(accepted);
    };
    pubs.forEach((pub) => {
      let settled = false;
      const once = (ok) => {
        if (settled) return;
        settled = true;
        finish(ok);
      };
      pub.on("ok", () => once(true));
      pub.on("failed", () => once(false));
      setTimeout(() => once(false), 5000);
    });
  });
}

export function shortKey(value) {
  if (!value) return "";
  return `${value.slice(0, 12)}…${value.slice(-6)}`;
}
