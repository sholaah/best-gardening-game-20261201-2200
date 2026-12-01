# Kebun Pala Banda — Gardening Game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sholaah/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sholaah/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Entry for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200): a 2D canvas gardening game set in a spice garden on the Banda Islands, Maluku, Indonesia.

## The game

You inherit a wild garden in Banda. Till 24 beds, plant six Indonesian spice crops — kemangi, cabai rawit, kunyit, jahe, cengkih, and pala — water them with your watering can every day, and harvest before they wilt. Water and soil fertility carry between days, so every day is a real choice: what to plant now, and what the season rewards.

- **6 crops on different schedules** (2–8 days), with season bonuses worth +50% sale price.
- **3 rotating seasons** (Hujan, Kemarau, Peralihan), 7 days each, with a season calendar on screen.
- **5 named neighbours** — Nenek Sari, Pak Amir, Laila, Yusuf, and Dewi — each with a story and a delivery quest.
- **18 feats** from your first furrow to a full season without a single wilted plant.
- **Day/night loop**: end the day, watch the garden grow overnight, read the morning summary.

## Controls

Mouse to click beds and panels; keyboard shortcuts: `1–5` tools, `Q/E` switch seed, `N` end day, `B` seed shop, `J` sell harvest, `H` help.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — no build step, no network requests. Screenshots are real renders of the game itself (`?shot=start|tend|harvest|feast&seed=1`).
