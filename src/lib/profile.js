export const LEVELS = [
  { name: "Listener", min: 0 },
  { name: "Signer", min: 80 },
  { name: "Delegate", min: 220 },
  { name: "Steward", min: 420 },
  { name: "Archivist", min: 720 },
  { name: "Relay", min: 1100 },
];

export const BADGES = [
  { id: "first-seal", name: "First seal", hint: "Seal your first ballot", test: (p) => p.votes >= 1 },
  { id: "regular", name: "Regular voice", hint: "Take part in three polls", test: (p) => p.votes >= 3 },
  { id: "watcher", name: "Night watch", hint: "Come back two days in a row", test: (p) => p.streak >= 2 },
  { id: "quill", name: "Quill", hint: "Open a poll from the studio", test: (p) => p.pollsCreated >= 1 },
  { id: "reader", name: "Reader", hint: "Open three poll rooms", test: (p) => p.opened.length >= 3 },
  { id: "hundred", name: "Hundred seals", hint: "Pass 100 experience points", test: (p) => p.xp >= 100 },
];

const GAINS = { vote: 40, read: 10, create: 80, visit: 15 };

const METERS = {
  "first-seal": (p) => [p.votes, 1],
  regular: (p) => [p.votes, 3],
  watcher: (p) => [p.streak, 2],
  quill: (p) => [p.pollsCreated, 1],
  reader: (p) => [p.opened.length, 3],
  hundred: (p) => [p.xp, 100],
};

export function blankProfile() {
  return {
    xp: 0,
    votes: 0,
    pollsCreated: 0,
    opened: [],
    streak: 0,
    lastDay: null,
    seenBadges: [],
  };
}

export function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function levelOf(xp) {
  let index = 0;
  LEVELS.forEach((level, i) => {
    if (xp >= level.min) index = i;
  });
  const current = LEVELS[index];
  const next = LEVELS[index + 1] || null;
  const ceil = next ? next.min : current.min + 400;
  const ratio = Math.min(1, Math.max(0, (xp - current.min) / (ceil - current.min)));
  return { current, next, ratio, remain: next ? next.min - xp : 0 };
}

export function earnedBadges(profile) {
  return BADGES.filter((badge) => badge.test(profile));
}

function touchStreak(profile) {
  const today = todayKey();
  if (profile.lastDay === today) return { streak: profile.streak, lastDay: today };
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  const streak = profile.lastDay === yesterday ? profile.streak + 1 : 1;
  return { streak, lastDay: today };
}

export function grant(profile, kind, extra = {}) {
  const base = { ...blankProfile(), ...profile, opened: profile.opened || [] };
  const streak = touchStreak(base);
  const next = {
    ...base,
    ...streak,
    xp: base.xp + (GAINS[kind] || 0),
    votes: base.votes + (kind === "vote" ? 1 : 0),
    pollsCreated: base.pollsCreated + (kind === "create" ? 1 : 0),
    opened: extra.pollId && !base.opened.includes(extra.pollId) ? [...base.opened, extra.pollId] : base.opened,
  };
  if (kind === "read" && extra.pollId && base.opened.includes(extra.pollId)) {
    next.xp = base.xp;
    next.lastDay = base.lastDay;
    next.streak = base.streak;
  }
  const unlocked = earnedBadges(next)
    .filter((badge) => !base.seenBadges.includes(badge.id))
    .map((badge) => badge.id);
  next.seenBadges = [...base.seenBadges, ...unlocked];
  return { profile: next, unlocked, gained: next.xp - base.xp };
}

export function progressOf(profile) {
  const p = { ...blankProfile(), ...profile, opened: profile?.opened || [] };
  return BADGES.map((badge) => {
    const [value, goal] = METERS[badge.id](p);
    const current = Math.min(value, goal);
    return { ...badge, current, goal, ratio: goal ? current / goal : 0 };
  });
}

export function questsFor(profile) {
  const marks = progressOf(profile);
  const byId = Object.fromEntries(marks.map((mark) => [mark.id, mark]));
  return [
    { id: "vote", label: "Seal a ballot", detail: "+40 XP", done: byId["first-seal"].ratio === 1, current: byId["first-seal"].current, goal: byId["first-seal"].goal },
    { id: "read", label: "Open three polls", detail: "+10 XP each", done: byId.reader.ratio === 1, current: byId.reader.current, goal: byId.reader.goal },
    { id: "streak", label: "Come back tomorrow", detail: "+15 XP a day", done: byId.watcher.ratio === 1, current: byId.watcher.current, goal: byId.watcher.goal },
    { id: "create", label: "Open a poll", detail: "+80 XP", done: byId.quill.ratio === 1, current: byId.quill.current, goal: byId.quill.goal },
  ];
}
