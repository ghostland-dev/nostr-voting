export function isOpen(poll, at = Date.now()) {
  if (poll.closed) return false;
  return !poll.endsAt || poll.endsAt * 1000 > at;
}

export function tally(poll, ballots) {
  const counts = Object.fromEntries(poll.options.map((option) => [option.id, 0]));
  const seen = new Set();
  const unique = [];
  [...ballots]
    .filter((ballot) => ballot.pollId === poll.id)
    .filter((ballot) => !poll.endsAt || ballot.createdAt <= poll.endsAt)
    .filter((ballot) => !poll.voters?.length || poll.voters.includes(ballot.pubkey))
    .sort((a, b) => a.createdAt - b.createdAt)
    .forEach((ballot) => {
      if (seen.has(ballot.pubkey) || counts[ballot.optionId] === undefined) return;
      seen.add(ballot.pubkey);
      counts[ballot.optionId] += 1;
      unique.push(ballot);
    });
  const total = unique.length;
  return { counts, total, unique };
}

export function choiceOf(pollId, pubkey, ballots) {
  return ballots.find((ballot) => ballot.pollId === pollId && ballot.pubkey === pubkey) || null;
}

export function mergePolls(seeds, incoming) {
  const map = new Map(seeds.map((poll) => [poll.id, poll]));
  incoming.forEach((poll) => map.set(poll.id, { ...map.get(poll.id), ...poll }));
  return [...map.values()].sort((a, b) => b.createdAt - a.createdAt);
}

export function mergeBallots(seeds, incoming) {
  const map = new Map();
  [...seeds, ...incoming].forEach((ballot) => {
    const key = `${ballot.pollId}:${ballot.pubkey}`;
    const prev = map.get(key);
    if (!prev || ballot.createdAt < prev.createdAt) map.set(key, ballot);
  });
  return [...map.values()];
}

export function percent(count, total) {
  if (!total) return 0;
  return Math.round((count / total) * 100);
}

export function remainingLabel(endsAt) {
  const delta = endsAt * 1000 - Date.now();
  if (delta <= 0) return "Closed";
  const hours = Math.round(delta / 3600000);
  if (hours < 24) return hours === 1 ? "1 hour left" : `${hours} hours left`;
  const days = Math.round(hours / 24);
  return days === 1 ? "1 day left" : `${days} days left`;
}
