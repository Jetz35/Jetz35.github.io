# Jetz35

[Portfolio](https://jetz35.github.io/) · [Host a room](https://jetz35-groups.jetz35.workers.dev/groups) · [Bible reader](https://jetz35-groups.jetz35.workers.dev/bible/)

## Random Group Generator

Choose a headcount (1–500) and group count (1–50). Share the QR code or player link. Each new browser gets a random nickname and joins one of the smallest groups. Refreshing keeps the same seat. Keep the player page open for move alerts.

Hosts can hold a name for a quarter second and drag it between columns, or tap a name to move or remove it. Manual moves override balancing. The original browser holds the host key. Rooms expire after 24 hours. Anyone with the player link can join until the room fills. Clearing site storage or changing browsers creates a new identity.

## Auto Bible Verse Generator

The [browser edition](jetz35/public/bible) accepts typed references, a picker, and dictation in English, Cantonese or Mandarin where supported. Confirm the reference to display it or add it to the queue. Use Open presentation for a second screen. The browser's speech service may process microphone audio.

The included texts are [Chinese Union Version](https://ebible.org/details.php?id=cmn-cu89t) and [Young’s Literal Translation](https://ebible.org/Bible/details.php?id=engylt) from eBible.org.

## Development

GitHub Pages serves the portfolio. Both apps run directly on Cloudflare Workers, with a D1 database in Asia-Pacific for shared rooms. The server and client source live in [jetz35](jetz35).

From `jetz35`, run `npm ci` and `npm run build`. For the first local run, apply the schema and launch the server.

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_silent_titanium_man.sql
npm start -- --port 8787
```

Run `node --test tests/bible.test.mjs` and, while the server is running, `node tests/rooms.mjs`.

To update the existing Cloudflare deployment, run `npm run build` in `jetz35`, then `npx wrangler deploy --config wrangler.groups.jsonc` from the same directory while signed in to the owning account. The production database is already initialized. A GitHub push only updates the static portfolio.
