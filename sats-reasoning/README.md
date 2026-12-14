# SATs Reasoning Practice

A WordPress plugin for daily Year 6 maths reasoning practice, built for one learner on a phone. The parent has a dashboard in wp-admin.

## Install

1. Zip the `sats-reasoning` folder (or use `sats-reasoning.zip` from the repo root) and upload it under Plugins, Add New, Upload Plugin. Activate it.
2. Create a page and put `[sats_reasoning]` on it. The page is the whole app: it covers the theme's header, menus and footer. If you want it inside the normal page layout instead, use `[sats_reasoning fullscreen="0"]`. Logged-out visitors see a login form, nothing else.
3. Create a WordPress user for your son (role Subscriber). Log in as him once on his phone. He stays signed in for a year.
4. Open **SATs Reasoning** in wp-admin. Under Settings, choose him as the learner.
5. Under Reminders, set a topic, a time and the page address (see below).

To make it an app on his phone: open the page in Chrome (Android) and choose Add to Home screen or Install app, or in Safari (iPhone) Share, then Add to Home Screen. It opens with its own icon and no browser bar.

If you put the shortcode on your site's front page, every visitor sees only the app (or its login form). Use a separate page if you want the front page for anything else.

If you use a caching plugin, exclude the practice page from the cache, because the page carries a login token.

## What he sees

* A short **spot the facts** warm-up: tap only the facts needed. One tap on an unneeded fact marks it wrong and gives a new question. He needs one clean round before the questions start.
* Ten questions a practice, drawn from 52 question families (see `docs/question-catalogue.md`). Names, objects, numbers and contexts change every time.
* Every family climbs five stages: pick the answer, pick the plan then answer, type the answer, fill in steps, show working. Stage 1 hides the choices until he taps to show them, and an answer given within a few seconds counts for very little, so guessing does not pay.
* **Estimation round** (four families: multiplication in a story, sums and differences, division, decimals). He rounds as the question says, then calculates with the rounded numbers. The exact answer is not accepted as an estimate. After answering he sees the exact figure and how close his estimate was. These start at stage 3.
* **How sure are you?** Before every answer he taps Guessing, Think so or Certain. A right answer he called a guess counts for half. A wrong answer he was certain about counts against him more, and is flagged for you.
* **One more go.** On typed answers a wrong first try shows only where to start (the first step), never the answer. A right second try counts, but for less. Stage 1 and 2 get no second go, so elimination does not become a game.
* **The trick.** After every question a one-line pattern ("Hidden extra step", "Round up the remainder", "Same units") so the same few ideas keep turning up across different stories.
* From stage 4 up the countdown is strict and the answer is taken when time runs out. Time allowed shrinks as a skill improves, and harder families get more time and more practice.
* The **arithmetic paper** (long multiplication, long division, fractions, decimals, percentages, order of operations) opens once the reasoning stages are strong, or whenever you switch it on.
* **Lessons end on clean right answers, with no limit.** He banks N clean answers (Settings, default 10) and must also clear every kind of question he slipped on, with three clean right answers of that kind. Wrong, helped, guessed or rushed answers put that kind on an owed list that survives stopping. Four misses on one kind locks practice until a grown-up clears it with a code or from the dashboard, and you get a ntfy message.
* **Space theme (default).** Mission control home screen: today's goal ring, a week strip, a star map with one planet per strand (arc = how sure the app is, moons = stage reached), a 14 day flight log, and the mystery object. Switch to the paper look under Settings, Look.
* **Built from the real papers.** I read the official 2024, 2025 and 2026 KS2 reasoning papers (Papers 2 and 3) from gov.uk. Admin tab "All question types" lists every item in them, what it asks, how it is answered, and which question type practises it, plus a coverage check against the Year 6 content codes and a live sample of every type. Gov.uk only keeps three years online, so older papers were not read. `docs/question-catalogue.md` has the same list, and `docs/learning-design.md` explains the design choices and which are evidence versus judgement.
* **Look and feel (paper theme).** Off-paper background, ink and brass palette, serif question text, monospace numbers. Motion marks changes of state only: screens settle in, the level ring fills, new pixels fade into the picture, money counts up, and the confidence marker glides. While a question is open nothing moves except the timer. Everything switches off for people who set reduced motion on their phone.
* Reward: each correct answer adds one pixel to a hidden space picture (rocket, Saturn, UFO, astronaut, moon, comet), shown on the home screen only. He names the picture to unlock the next. There are levels, and no sounds or animation anywhere.
* **Pocket money record** (on by default, switch off in Settings). 1p for each answer right first time without help, a daily cap of 30p and a 50p bonus for each new level. All three are settings. The server applies the cap. The plugin only records what you owe him and never pays anything. The Progress tab shows earned, paid and owed, with a Mark paid button.
* Worked examples that fade away were left out on request.

## How scoring works

Each skill has a confidence figure, not a streak. A right answer raises it, but less when it could be a guess (multiple choice), when a hint was used, or when it was over time. A wrong answer drops it sharply. Confidence fades over weeks, so skills he has mastered come back as occasional re-checks. A skill moves up a stage only when confidence is high and he has answered enough questions at that stage. Harder families need more of both.

## Reminders (ntfy)

1. Install the ntfy app on your phone and subscribe to a topic name that is hard to guess.
2. In the plugin: Reminders tab, switch on, enter the same topic, a first reminder time, a stop time and a repeat interval in minutes.
3. From the first reminder time the plugin repeats until the daily goal is met or the stop time passes. When he finishes, you get a short "done" message.

WordPress runs scheduled jobs only when the site gets a visit. For exact timing, add a server cron job that requests `/wp-cron.php` every five minutes and set `DISABLE_WP_CRON` to `true`.

## Updating without losing anything

Answers live in two database tables (`srp_attempts`, `srp_mastery`). Replace the plugin files with a newer version and the tables are extended, never emptied (version 1.0.0 to this one adds a single `conf` column). Question families live in the plugin files, so new ones appear with an update. If an update changes the scoring rules, press **Recalculate scores from history** on the Progress tab. You can also add your own question families without code on the Custom questions tab.

## Tests

```
node tests/generate.test.js     # generates 400 questions per family and checks answers, options and text
node tests/catalogue.js         # rebuilds docs/question-catalogue.md
```
`tests/e2e.js` and `tests/admin-smoke.js` drive the app in a headless browser against a mock server and need Playwright.
