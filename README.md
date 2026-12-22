<p align="center"><img src="docs/readme/hero.jpg" alt="Ddanjit Arcade home screen with an office building at dusk" width="100%"></p>

<p align="center"><b>English</b> · <a href="README.ko.md">한국어</a></p>

# Ddanjit Arcade (딴짓오락실)

**One round a day, then leave on time.** A browser arcade for Korean office workers. No login, no sound. The site itself is in Korean; *ddanjit* means doing something other than what you're supposed to be doing.

## What's inside

| | Title | In one line | Time |
|---|---|---|---|
| Daily | **Kaltoe** `/kaltoe` | Grab your bag and sneak out past the bosses. Same board for everyone, new at midnight KST | 2–3 min |
| Daily | **Nunchi** `/nunchi` | Pick your answer, then guess the majority's. Results the next day | 10 s |
| Together | **Liar Game** `/liar` | One phone, 3–10 people | 5–10 min |
| Together | **Off-work Race** `/race` | Last one out buys the coffee | 30 s |
| Quick | **Typing** `/typing` | Three sentences decide your fingers' job title | 1 min |
| Quick | **Salary Clock** `/salary` | Watch today's pay tick up | Leave it on |

Finish either daily game and today's window goes dark on the home screen building. There are no streaks, so a holiday costs you nothing.

<p align="center">
  <img src="docs/readme/kaltoe.jpg" width="24%" alt="Kaltoe board">
  <img src="docs/readme/nunchi.jpg" width="24%" alt="Nunchi question">
  <img src="docs/readme/race.jpg" width="24%" alt="Off-work Race">
  <img src="docs/readme/salary.jpg" width="24%" alt="Salary Clock">
</p>

## Boss key

Press <kbd>Esc</kbd>, or tap a screen corner three times quickly, and a dull spreadsheet covers the game. Do it again to pick up where you left off.

## What it won't do

- Ask for a login, payment or personal data, or offer chat
- Send your salary anywhere. It stays in your browser.
- Show ads during a game. All ads are currently off ([D27](docs/decisions.md)).

## Run it

Requires Node 24 or later.

```bash
npm install
```

```bash
npm run dev
```

| Command | What it does |
|---|---|
| `npm run check` | Lint, types, tests, build |
| `npm run stats` | Show the anonymous counts |

Environment variables are described in [`.env.example`](.env.example). In production the API will not work without `IP_HASH_SECRET` (16+ characters).

## How it's built

Next.js 16, React 19, Tailwind 4. The database is a single file through Node's built-in `node:sqlite`. It holds only Nunchi vote counts and anonymous visit counts, and everything except Nunchi still works if the server goes down.

Docs are in Korean: [plan](docs/plan.md), [handoff](docs/handoff.md), [human to-do](docs/human-todo.md), [decisions](docs/decisions.md), [specs](docs/specs/), [research](docs/research/), [shared modules](docs/modules.md).

## Credits and license

All questions, words, sentences, puzzles and art were made for this project. There is no license file, so all rights are reserved. Made by STEADY TO VIVID STUDIO.
