import { nip19 } from "nostr-tools";
import { shortKey } from "./nostr";

export function displayName(person, session) {
  if (session?.pk && person.pubkey === session.pk && session.name) return session.name;
  if (!person.name || person.name === "Voter" || person.name === "Unnamed") {
    return shortKey(person.npub || person.pubkey);
  }
  return person.name;
}

export function voterRoster(polls, ballots) {
  const pollsById = new Map(polls.map((poll) => [poll.id, poll]));
  const people = new Map();

  ballots.filter((ballot) => !ballot.seed).forEach((ballot) => {
    const poll = pollsById.get(ballot.pollId);
    if (!poll) return;
    const option = poll.options.find((item) => item.id === ballot.optionId);
    const prev = people.get(ballot.pubkey) || {
      pubkey: ballot.pubkey,
      name: ballot.name || "Unnamed",
      votes: [],
      lastAt: 0,
    };
    if ((ballot.createdAt || 0) >= prev.lastAt) {
      prev.name = ballot.name || prev.name;
      prev.lastAt = ballot.createdAt || 0;
    }
    prev.votes.push({
      pollId: poll.id,
      title: poll.title,
      choice: option?.label || ballot.optionId,
      createdAt: ballot.createdAt || 0,
      sample: Boolean(poll.seed),
    });
    people.set(ballot.pubkey, prev);
  });

  return [...people.values()]
    .map((person) => {
      let npub = person.pubkey;
      try {
        npub = nip19.npubEncode(person.pubkey);
      } catch {
        npub = person.pubkey;
      }
      const votes = person.votes.sort((a, b) => b.createdAt - a.createdAt);
      return { ...person, npub, votes };
    })
    .sort((a, b) => b.lastAt - a.lastAt || b.votes.length - a.votes.length);
}

export function feedbackDraft(people) {
  return {
    title: "How was this chamber for you?",
    description: "A follow-up for people who already voted. The reply is public, like every ballot.",
    category: "Open",
    days: 7,
    options: ["I would vote again", "Change the questions", "I want a quieter room"],
    voters: people.map((person) => person.npub).join("\n"),
  };
}

export function inviteDraft(people) {
  return {
    title: "",
    description: "",
    category: "Open",
    days: 3,
    options: ["", ""],
    voters: people.map((person) => person.npub).join("\n"),
  };
}
