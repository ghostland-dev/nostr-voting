# Chamber

A voting chamber on the [Nostr](https://github.com/nostr-protocol/nostr) protocol. Every ballot is a signed event. One key, one vote. The studio opens new polls, and the passport keeps the seals.

Published at [ghostland-dev.github.io/nostr-voting](https://ghostland-dev.github.io/nostr-voting/).

## Preview

The gate. The key is created in the browser.

![Chamber gate](docs/screenshots/porte.png)

The polls of the moment, with tallies and a poll just opened from the studio.

![Poll hall](docs/screenshots/scrutins.png)

Sealing a ballot, the tally moving, and the first badge.

![Sealed ballot](docs/screenshots/bulletin.png)

The passport: rank, streak, quests, badges.

![Passport](docs/screenshots/passeport.png)

The board places your vote against the opening memory.

![Board](docs/screenshots/tableau.png)

The steward studio: question, choices, duration, and polls already open.

![Studio](docs/screenshots/atelier.png)

## What the app does

- **Identity.** A Nostr key is generated in the browser, or restored from an `nsec`. It does not leave the machine.
- **Polls.** Four opening polls live locally, so the chamber is full on the first visit. A steward publishes more.
- **Signed ballot.** The choice leaves as a kind 1 event, tagged `nostr-voting`, toward `nos.lol`, `relay.damus.io`, and `relay.nostr.band`. A key counts once per poll.
- **Studio.** Title, context, two to six choices, duration, close. The steward role is local, except for the public key configured in the project, which stays a steward everywhere.
- **Honest relay.** If no relay answers, the ballot stays in the chamber and the interface says so.

## Gamification

Points live in the browser, attached to the key.

| Action | Gain |
| --- | --- |
| Open a poll for the first time | 10 XP |
| Seal a ballot | 40 XP |
| Publish a poll | 80 XP |

Ranks run from Listener to Relay. Six badges mark the path: First seal, Regular voice, Night watch, Quill, Reader, Hundred seals. A streak counts the days you come back. The board compares that path with five sample figures, clearly labeled as samples.

## Stack

| | |
| --- | --- |
| Interface | React 18, Create React App |
| Style | Tailwind CSS |
| Protocol | nostr-tools 1.3 |
| Feedback | react-hot-toast |
| Hosting | Vercel |

## Run

```bash
git clone https://github.com/ghostland-dev/nostr-voting.git
cd nostr-voting
npm install
npm start
```

The app opens at `http://localhost:3000`.

| Command | Role |
| --- | --- |
| `npm start` | Development server |
| `npm run build` | Production build |
| `npm test` | Tests |

## Configure

- **Relays.** The list is in `src/lib/nostr.js` (`RELAYS`).
- **Steward key.** `STEWARD`, in the same file. A key that matches this value opens the studio without the demo button.

## Structure

```text
src/
  App.js                 Session, relay, seals
  components/            Gate, hall, ballot, passport, board, studio
  lib/nostr.js           Signing, publish, read
  lib/profile.js         Ranks, badges, quests
  lib/polls.js           Tally, one vote per key
  data/seeds.js          Opening polls
docs/screenshots/        README captures
```

## Limits

This is not an election. Anyone can create several keys. Public relays may ignore an event. The opening polls and the board memory are local data, not a relay result. Points are not published: they stay in `localStorage`.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fghostland-dev%2Fnostr-voting)

## Author

**Ismail Mouyahada**

- GitHub: [@ghostland-dev](https://github.com/ghostland-dev)
- Site: [ismail-mouyahada.com](https://www.ismail-mouyahada.com)
