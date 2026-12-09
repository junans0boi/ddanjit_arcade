<!--
   _____________________________________
  |  ___________________________________|
  | |  if you are reading the raw       |
  | |  markdown, you are not working    |
  | |  either. welcome, friend.         |
  | |___________________________________|
  |_____________________________________|
         \ \                 / /
          \_\_______________/_/
-->

<p align="center">
  <img src="docs/readme/hero.svg" alt="딴짓오락실 — DDANJIT ARCADE" width="100%">
</p>

<p align="center">
  <b>English</b> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white">
  <img alt="Node 24+" src="https://img.shields.io/badge/Node-%E2%89%A524-5fa04e?logo=nodedotjs&logoColor=white">
  <img alt="node:sqlite" src="https://img.shields.io/badge/DB-node%3Asqlite%20(one%20file)-003b57?logo=sqlite&logoColor=white">
  <img alt="tests" src="https://img.shields.io/badge/tests-147%20passing-2fd47a">
  <br>
  <img alt="login" src="https://img.shields.io/badge/login-nope-lightgrey">
  <img alt="payments" src="https://img.shields.io/badge/payments-nope-lightgrey">
  <img alt="sound" src="https://img.shields.io/badge/sound-muted%20by%20default-lightgrey">
  <img alt="cookies" src="https://img.shields.io/badge/tracking%20cookies-0-lightgrey">
  <img alt="ads during gameplay" src="https://img.shields.io/badge/ads%20during%20gameplay-0-ff3fa4">
</p>

> **딴짓** (*ddanjit*, Korean): *n.* the thing you do instead of the thing you're supposed to be doing.
> **오락실** (*orak-sil*): *n.* an arcade.

**딴짓오락실 (Ddanjit Arcade)** is a tiny web arcade for two very specific situations:

1. **The 5-minute break** — when you have exactly one coffee's worth of time and zero desire to open Jira.
2. **The group hangout** — when everyone is at the table, there's one phone, and somebody says *"let's play something."*

It also ships a few "office tools" that are technically productive, if you squint: a salary clock, a lunch roulette, and a ladder for deciding who buys coffee.

No accounts. No payments. No sound unless you ask. No ads while you're actually playing. And a **boss key**, because we are adults with jobs.

---

## Table of contents

- [The cabinet](#-the-cabinet)
- [Screenshots](#-screenshots)
- [The Boss Key™](#-the-boss-key)
- [Things we refuse to do](#-things-we-refuse-to-do)
- [Architecture (such as it is)](#-architecture-such-as-it-is)
- [Quick start](#-quick-start)
- [Configuration](#%EF%B8%8F-configuration)
- [Project layout](#-project-layout)
- [Testing](#-testing)
- [Deploying](#-deploying)
- [Docs map](#-docs-map)
- [FAQ](#-faq)
- [Roadmap / known unknowns](#-roadmap--known-unknowns)
- [Credits & license](#-credits--license)

---

## 🕹 The cabinet

| | Game | Route | Mode | What it is | Server? |
|---|---|---|---|---|---|
| 🕵️ | **Liar Game** (라이어게임) | `/liar` | Party | Pass one phone around. Everyone sees the secret word except the liar. Talk, accuse, reveal. | ❌ |
| ⌨️ | **Typing Test** (타자 속도 테스트) | `/typing` | Break | Korean typing speed in strokes per minute + accuracy. 5 sentences per round. | ❌ |
| 🔗 | **Word Chain** (끝말잇기) | `/wordchain` | Break | Korean word-chain duel against the computer. 30 seconds per turn. Don't choke. | ❌ |
| ⚽ | **Guess the Player** (선수 이름 맞추기) | `/players` | Break | Unlock hints one line at a time, guess the football player. 110 players. | ❌ |
| 💸 | **Salary Clock** (월급 시계) | `/salary` | Tool | Watch today's earnings tick up, per second. Emotionally risky. | ❌ |
| 🍜 | **Lunch Roulette** (점심 메뉴 룰렛) | `/lunch` | Tool | Share a link, everyone drops menu ideas, the host spins. Democracy, but faster. | ✅ the only one |
| 🪜 | **Ladder & Roulette** (사다리·룰렛 내기) | `/ladder` | Tool | Ladder or wheel for "who buys coffee" and "who's on dish duty." | ❌ |
| 🧩 | **Daily Quiz** (초성·속담 일일 퀴즈) | `/quiz` | Break | Korean initial-consonant + proverb puzzle, one per day, 5 tries. | ❌ · *hidden until the proverbs are fact-checked* |

Every game has a rules page at `/<game>/rules`. The portal home (`/`) groups them into **party / break / tool**.

<details>
<summary><b>Gameplay details nobody asked for</b> (click)</summary>

- **Liar Game** — 3 to 10 players, 10 word categories (all hand-written, no duplicates). Optional variants: *Fool Liar* (the liar gets a different word and doesn't know they're the liar) and *Two Liars* (5+ players). 3 or 5 minute discussion timer. The liar gets a comeback shot: guess the word, steal the win. The word card is **hold-to-reveal** — let go and it hides instantly, so the person next to you can't shoulder-surf.
- **Typing Test** — strokes are counted by decomposing Hangul into 2-beolsik key presses (Shift doesn't count). Pasting is blocked, because of course someone tried.
- **Word Chain** — Korean initial-sound rule (두음법칙) is allowed. "One-shot" killer words are banned on your *first* answer so the computer doesn't get instantly dunked on. After that? Fair game.
- **Guess the Player** — 5 chances; opening a hint costs one. Data from Wikidata (CC0), snapshot dated 2026-12-08. Players transfer; the data doesn't. Yet.
- **Salary Clock** — only counts during your working hours, supports night shifts that cross midnight. Your salary **never leaves your browser.**
- **Lunch Roulette** — rooms die after 48 hours. Profanity filter + per-IP rate limit (5 rooms/day, 50 menus/room, 5 menus/browser, 20 chars/menu).
- **Ladder & Roulette** — names stay in your browser. No drinking/betting copy, on purpose.

</details>

---

## 📸 Screenshots

<p align="center">
  <img src="docs/readme/home.jpg" width="24%" alt="Portal home">
  <img src="docs/readme/liar.jpg" width="24%" alt="Liar game: hold to reveal the word card">
  <img src="docs/readme/typing.jpg" width="24%" alt="Typing test result: 524 strokes per minute">
  <img src="docs/readme/wordchain.jpg" width="24%" alt="Word chain: you win">
</p>
<p align="center">
  <img src="docs/readme/players.jpg" width="24%" alt="Guess the player: first hint opened">
  <img src="docs/readme/salary.jpg" width="24%" alt="Salary clock result card">
  <img src="docs/readme/ladder.jpg" width="24%" alt="Roulette mode of the ladder tool">
  <img src="docs/readme/boss-sheet.jpg" width="24%" alt="The boss screen: a very boring spreadsheet">
</p>

<sub>Mobile viewport (390×844), production build. That last one isn't a bug. That's the feature.</sub>

---

## 🫣 The Boss Key™

<p align="center">
  <img src="docs/readme/boss-key.svg" alt="Esc or triple-tap a corner turns the game into a spreadsheet" width="100%">
</p>

Every arcade needs an emergency exit. Ours:

| Trigger | Where |
|---|---|
| <kbd>Esc</kbd> | Desktop |
| Tap the **same screen corner 3 times** | Mobile |

The screen instantly becomes a deeply uninteresting quarterly spreadsheet. Same trigger flips it back. Some implementation trivia, for the nerds:

- **State is preserved.** The boss screen is a modal `<dialog>` layered *over* the game, not a route change. Your Liar Game round, your typing streak — all still there.
- **IME-aware.** On a Korean keyboard, <kbd>Esc</kbd> is also how you cancel Hangul composition. The handler ignores the <kbd>Esc</kbd> that ends a composition, so you don't accidentally panic-switch mid-word.
- **Taps on controls don't count.** Corner taps on buttons, inputs, links, etc. are ignored, and the click that follows a successful triple-tap is swallowed so it can't hit the game underneath.
- **Optional tab disguise.** Turn it on and while the boss screen is up, the tab title becomes `문서1` ("Document1"). A `MutationObserver` keeps it that way even if the page under it tries to change the title.
- **Not a clone of any real office app.** On purpose. It's a generic table. Plausible deniability, legally and socially.

Logic lives in [`src/lib/portal/boss.ts`](src/lib/portal/boss.ts) (pure, tested), wiring in [`src/components/boss/BossKey.tsx`](src/components/boss/BossKey.tsx).

---

## 🚫 Things we refuse to do

These are product rules, not TODOs:

- **No login.** Nothing here is worth an account.
- **No payments, no subscriptions, no loot boxes.**
- **No sound.** Every game is silent. There isn't even a mute button, because there's nothing to mute.
- **No ads on gameplay screens, the boss screen, or the Liar Game "pass the phone" screen.** Ads appear only on result/list/rules pages, max one per screen.
- **Salary input never touches the server.** Not "we don't log it." It's never sent.
- **No tracking cookies, no user IDs.** Analytics is a self-hosted, per-day counter: `(date, page, event, source) → count`. That's it.
- **No external fonts, images, or CDNs.** System fonts only. The page you load is the page you get.
- **Hand-written content.** Liar words, word-chain dictionary, typing sentences — written for this project, not scraped from someone else's dictionary file.
- **The database only exists for lunch rooms** (plus the visit counter and rate limiter that protect it).

---

## 🏗 Architecture (such as it is)

```mermaid
flowchart LR
    subgraph Browser["📱 Your browser (does ~everything)"]
        G["Liar · Typing · Word chain<br/>Players · Salary · Ladder · Quiz"]
        LS[("localStorage<br/>settings, salary")]
        G <--> LS
    end

    subgraph Server["🖥 Next.js server"]
        API1["/api/lunch/rooms"]
        API2["/api/track"]
        F["profanity filter<br/>+ rate limit (hashed IP)"]
        DB[("node:sqlite<br/>ddanjit.db")]
        API1 --> F --> DB
        API2 --> DB
    end

    G -- "🍜 lunch room only" --> API1
    G -- "daily counters, no IDs" --> API2
```

- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS 4.
- **Database:** Node's built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html). One file. No ORM, no driver, no Docker. Expired lunch rooms are swept on server start via `src/instrumentation.ts`.
- **Share cards:** result cards are drawn client-side on a `<canvas>` and saved as images (`src/lib/card/`).
- **Tests:** Vitest, colocated as `*.test.ts` next to the pure logic in `src/lib/`.

---

## 🚀 Quick start

Requires **Node 24+** (`.nvmrc` pins 26 — `node:sqlite` is why).

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Open <http://localhost:3000>, then immediately press <kbd>Esc</kbd> to make sure it works. You know. For science.

---

## ⚙️ Configuration

All optional in dev. See [`.env.example`](.env.example).

| Variable | What | Default |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public base URL (used for share links, metadata) | `http://localhost:3000` |
| `DATA_DIR` | Folder for the SQLite file | `./data` |
| `IP_HASH_SECRET` | Secret for hashing IPs in the rate limiter. **Required in production**, 16+ chars. `openssl rand -hex 32` | — |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | AdSense client ID. Ad slots render only if both are set | — |
| `NEXT_PUBLIC_ADSENSE_SLOT` | AdSense slot ID | — |

`NEXT_PUBLIC_*` values are baked in at build time — change them, rebuild.

### Scripts

| Command | Does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / run |
| `npm run check` | **Lint → typecheck → tests → build.** CI runs exactly this. |
| `npm test` | Vitest once |
| `npm run test:watch` | Vitest, watching |
| `npm run stats` | Print visit counters from the local DB |

---

## 🗂 Project layout

```text
src/
├─ app/           # routes: /liar /typing /wordchain /players /salary /lunch /ladder /quiz
│                 #         + /about /privacy /terms /contact + /api/{lunch,track}
├─ components/    # shared UI (GameShell, AdSlot, ShareActions…) + one folder per game
│  └─ boss/       # 🫣
├─ lib/           # pure logic, one folder per game, *.test.ts right next to it
│  └─ server/     # sqlite, rate limit, profanity filter, reports, IP hashing
└─ content/       # hand-written data: liar words, word chain, typing sentences, quiz, players
docs/             # decisions, specs, module guide, handoff notes
deploy/           # PM2 config
scripts/          # stats.ts
```

---

## 🧪 Testing

```bash
npm run check
```

27 test files, 147 tests, all green at the time of writing. They cover the fun stuff — Hangul stroke counting, word-chain rules, the corner-tap state machine, ladder fairness, profanity filter edge cases (yes, including the ones that hide behind spaces), rate limiting, and KST date math.

Things verified by hand in headless Chrome (390×844 and 1280×800): boss key toggle/restore, a full Liar Game round, salary clock sending nothing over the network, lunch roulette showing the same result in two browsers, and all 8 rules pages.

Not yet verified: real phone touch, real Korean IME on device, KakaoTalk in-app browser, ads turned on, card image saving. PRs from people with phones welcome.

---

## 📦 Deploying

The intended setup is boring on purpose: one machine, **PM2** running `next start` on port **3014**, behind **Caddy**. Config lives in [`deploy/ecosystem.config.cjs`](deploy/ecosystem.config.cjs). Production needs `IP_HASH_SECRET` set, and a writable `DATA_DIR`.

---

## 📚 Docs map

| Doc | What's inside |
|---|---|
| [`딴짓오락실 기획서 (서비스 B).md`](%EB%94%B4%EC%A7%93%EC%98%A4%EB%9D%BD%EC%8B%A4%20%EA%B8%B0%ED%9A%8D%EC%84%9C%20%28%EC%84%9C%EB%B9%84%EC%8A%A4%20B%29.md) | The original product plan (Korean) |
| [`docs/handoff.md`](docs/handoff.md) | Where things stand. Read this first if you're picking the project up. |
| [`docs/decisions.md`](docs/decisions.md) · [`docs/decisions/`](docs/decisions/) | Every "why", numbered (D1, D2, …) |
| [`docs/specs/`](docs/specs/) | Per-feature specs and acceptance criteria |
| [`docs/modules.md`](docs/modules.md) | How to use the shared modules (ads, share cards, analytics, DB) |

---

## ❓ FAQ

**Is this productive?**
No. That's the point. Please see the name.

**Why does the typing test say "524 타" instead of WPM?**
Korean typing speed is traditionally measured in strokes (타) per minute, not words. 가 is two strokes: ㄱ + ㅏ. The math is in [`src/lib/typing/`](src/lib/typing/).

**Can my boss see the salary clock?**
Only if they're looking at your screen, in which case — <kbd>Esc</kbd>.

**Why is the database SQLite in a single file?**
Because the only thing that needs a server is a lunch poll that self-destructs in 48 hours. Postgres would be a cry for help.

**Why no sound?**
You are, statistically, in an office.

**Is there multiplayer?**
Real-time multiplayer is a v2 idea with no date attached. For now, the multiplayer protocol is "hand the phone to the person on your left."

---

## 🗺 Roadmap / known unknowns

- [x] 7 games/tools ready for the **2026-12-26** launch
- [ ] Daily Quiz — waiting on fact-checking 23 proverbs
- [ ] Domain + AdSense
- [ ] Real-device testing (touch, Korean IME, KakaoTalk in-app browser)
- [ ] Branching "cider" story game *(idea stage)*
- [ ] More one-phone party games *(idea stage)*
- [ ] Real-time multiplayer *(v2, someday, maybe)*

---

## 🙏 Credits & license

- Player data: [Wikidata](https://www.wikidata.org/), CC0.
- Everything else (words, sentences, puzzles, art in this README) was written for this project.
- Built by **Steady2Vivid** — a one-person studio, after hours.

No license file yet, so all rights reserved by default.

<p align="center">
  <sub>Made with ☕ and mild guilt. Press <kbd>Esc</kbd> to close this README.</sub>
</p>
