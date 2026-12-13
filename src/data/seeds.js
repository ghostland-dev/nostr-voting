const day = 86400;
const now = () => Math.floor(Date.now() / 1000);

const names = ["Ada", "Niel", "Cleo", "Jun", "Mira", "Otto", "Lina", "Hugo", "Noor", "Eden"];

function ballots(pollId, weights) {
  const created = [];
  let n = 0;
  weights.forEach(([optionId, count]) => {
    for (let i = 0; i < count; i += 1) {
      const name = names[n % names.length];
      created.push({
        id: `${pollId}-${optionId}-${i}`,
        pollId,
        optionId,
        pubkey: `seed${String(n).padStart(4, "0")}${"ab".repeat(30)}`.slice(0, 64),
        name,
        createdAt: now() - (n + 3) * 3600,
        seed: true,
      });
      n += 1;
    }
  });
  return created;
}

export function openingPolls() {
  const t = now();
  return [
    {
      id: "seed-relays",
      title: "Should public relays be funded by zaps?",
      description:
        "Relay bandwidth is not an invisible gift. The chamber decides: a voluntary tip when you zap, or are open gifts still enough?",
      category: "Network",
      authorName: "Stewardship",
      createdAt: t - day * 2,
      endsAt: t + day * 5,
      seed: true,
      options: [
        { id: "tip", label: "Yes, tip the relay" },
        { id: "gifts", label: "No, gifts are enough" },
        { id: "trial", label: "A thirty-day trial" },
      ],
    },
    {
      id: "seed-client",
      title: "Which client should get the chamber’s next grant?",
      description:
        "One envelope this quarter. It goes to the client that makes Nostr readable for someone who has never held a key.",
      category: "Clients",
      authorName: "Stewardship",
      createdAt: t - day,
      endsAt: t + day * 3,
      seed: true,
      options: [
        { id: "mobile", label: "A calm mobile client" },
        { id: "web", label: "A web client, no extension" },
        { id: "local", label: "A local-first client" },
      ],
    },
    {
      id: "seed-names",
      title: "Show chamber names, or only the key?",
      description:
        "A name makes a poll easier to read. A key alone protects. Both can sit side by side, if the chamber says so.",
      category: "Identity",
      authorName: "Stewardship",
      createdAt: t - day * 3,
      endsAt: t + day * 8,
      seed: true,
      options: [
        { id: "name", label: "The name, next to the key" },
        { id: "key", label: "The key, and nothing else" },
      ],
    },
    {
      id: "seed-results",
      title: "Should results show before the poll closes?",
      description:
        "Seeing the trend changes the hand of whoever votes next. This poll is already closed. It stays as an archive.",
      category: "Rule",
      authorName: "Stewardship",
      createdAt: t - day * 12,
      endsAt: t - day,
      seed: true,
      closed: true,
      options: [
        { id: "open", label: "Yes, keep the trend visible" },
        { id: "sealed", label: "No, unseal them at the end" },
      ],
    },
  ];
}

export function openingBallots() {
  return [
    ...ballots("seed-relays", [
      ["tip", 18],
      ["gifts", 7],
      ["trial", 11],
    ]),
    ...ballots("seed-client", [
      ["mobile", 9],
      ["web", 14],
      ["local", 6],
    ]),
    ...ballots("seed-names", [
      ["name", 15],
      ["key", 10],
    ]),
    ...ballots("seed-results", [
      ["open", 8],
      ["sealed", 21],
    ]),
  ];
}

export const GALLERY = [
  { name: "Ada", xp: 860, votes: 14, title: "Archivist" },
  { name: "Niel", xp: 640, votes: 11, title: "Steward" },
  { name: "Cleo", xp: 410, votes: 8, title: "Delegate" },
  { name: "Jun", xp: 260, votes: 5, title: "Signer" },
  { name: "Mira", xp: 120, votes: 3, title: "Signer" },
];
