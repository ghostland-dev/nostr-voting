# Chamber

An open-source voting app. It runs polls on [Nostr](https://github.com/nostr-protocol/nostr), an open network of relays. A classic online poll lives in one database. Chamber needs no account and no email. Each ballot is signed by the voter’s own key, counted once for that key, and published to several relays.

Two honest points. There is no blockchain. Votes are not anonymous: they are pseudonymous, tied to a public key. The display name and the choice are readable too.

Treat it as a community poll, not an election.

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

- **Identity.** A Nostr key is generated in the browser, or restored from an `nsec`. The secret key stays in `sessionStorage` for the open tab. It is not written to `localStorage`. Save the `nsec` before updating: the next visit asks for it again.
- **Polls.** Four opening polls live locally, so the chamber is full on the first visit. A steward publishes more. Only the author can close a poll they published.
- **Signed ballot.** The choice leaves as an ordinary kind 1 note, tagged `nostr-voting`, toward `nos.lol`, `relay.damus.io`, and `relay.nostr.band`. One key is counted once. The note can also appear in a social feed. The event shows the key, the name, and the choice.
- **Studio.** Title, context, two to six choices, duration, an invite list, and close. An empty list lets every key vote, so one person can vote again with a new key. A filled list keeps only those public keys. The steward role is local, except for the public key configured in the project, which stays a steward everywhere.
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
| Hosting | GitHub Pages |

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

This is a community poll, not an election.

- **Pseudonymous, not anonymous.** The public key, the display name, and the choice are readable on the relay. True anonymity would need another design, such as blind signatures or ring signatures. That is not built.
- **Several keys.** Without an invite list, one person can create several keys and vote several times. With a list, only those keys are counted. A hand-sent ballot from outside the list is ignored.
- **Close.** A close message is accepted only from the poll’s creator. The same attack from another key leaves the poll open. The built-in samples have no creator key, so a close still applies to them in this browser.
- **Late ballots.** A ballot dated after the deadline is left out of the tally. The voter writes that date, so a backdated ballot still counts. Serious use needs a trusted timestamp.
- **Secret key.** It stays in `sessionStorage` and disappears with the tab. It is no longer stored in clear text in `localStorage`. Any script injected into the page can still read it while the tab is open. A NIP-07 signer extension would keep the key out of the app. Save the `nsec` before updating, then sign in again.
- **Kind 1 notes.** Polls and ballots are ordinary notes. They can show up in social feeds. The Nostr poll format is [NIP-88](https://github.com/nostr-protocol/nips/blob/master/88.md).
- **Samples.** The opening polls and their votes live in this browser. They are listed apart from polls published to a relay. The board’s five figures are samples too.
- **Relays.** Public relays may ignore an event.

## What comes next

1. Anonymous ballots.
2. Signing through a NIP-07 extension, so the app never sees the secret key.
3. NIP-88, instead of ordinary notes.
4. Keep sample votes out of any tally that also holds a real ballot.
5. Automated tests.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fghostland-dev%2Fnostr-voting)

## Author

**Ismail Mouyahada**

- GitHub: [@ghostland-dev](https://github.com/ghostland-dev)
- Site: [ismail-mouyahada.com](https://www.ismail-mouyahada.com)
