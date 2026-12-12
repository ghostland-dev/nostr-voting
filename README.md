# Nostr Voting

A lightweight voting application built on the [Nostr](https://nostr.com) protocol. Votes are published as events to a public relay, and an admin panel lets an authorized user create new voting posts.

> Originally built while following a Nostr tutorial ([video](https://youtu.be/L4LUD2j-asA)) and extended with an admin panel and result charts.

## Features

- **Vote on Nostr**: each vote is published as a Nostr event (kind 1) to a public relay.
- **Live results**: vote counts are read back from the relay and displayed with charts (Chart.js and ApexCharts).
- **Admin panel**: the admin signs in with a Nostr private key and creates new voting posts with a title and a description.
- **Key handling**: the private key field can be shown or hidden, and events are signed in the browser.
- **User feedback**: toast notifications confirm published votes and report relay errors.
- **Interface**: built with React and Tailwind CSS, with a sidebar layout and dark mode classes.

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | React 18, Create React App |
| Styling | Tailwind CSS, PostCSS |
| Nostr | nostr-tools |
| Charts | Chart.js, react-chartjs-2, ApexCharts, react-apexcharts |
| UI helpers | react-hot-toast, react-icons |
| Deployment | Vercel |

## Getting started

### Prerequisites

- Node.js 16 or later
- npm

### Installation

```bash
git clone https://github.com/ghostland-dev/nostr-voting.git
cd nostr-voting
npm install
npm start
```

The app runs at `http://localhost:3000`.

### Available scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm test` | Run the test runner |

## Configuration

- **Relay**: the app connects to `wss://relay.damus.io`. Change the relay URL in `src/App.js` to use another one.
- **Admin identity**: the admin is identified by a Nostr public key set in `src/App.js` (`ADMIN_PUBLIC_KEY`). Replace it with your own key before deploying your own instance.

## Project structure

```text
src/
  App.js                    Relay connection, vote publishing and counting
  components/
    AdminPanel.js           Create voting posts
    UserVoting.js           Voting interface and results
    Sidebar.js              Navigation
  index.js                  Application entry point
public/                     Static assets and PWA manifest
vercel.json                 Vercel configuration
```

## Known limitations

This project is a demonstration of Nostr concepts, not a tamper-proof election system.

- Votes are plain kind 1 notes counted by their content, so there is no protection against duplicate voting by multiple keys.
- Results depend on a single public relay, which may limit or drop events.
- The candidate options are defined in the code.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fghostland-dev%2Fnostr-voting)

## License

No license file is included yet. Please contact the author before reusing this code.

## Author

**Ismail Mouyahada**, Software Engineer and DevOps

- GitHub: [@ghostland-dev](https://github.com/ghostland-dev)
- Website: [ismail-mouyahada.com](https://www.ismail-mouyahada.com)
