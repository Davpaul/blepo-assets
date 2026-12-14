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
* **Lessons end on clean right answers, with no limit.** He banks N clean answers (Settings, default 10) and must also clear every kind of question he slipped on, with three clean right answers of that kind. Wrong, helped, guessed or rushed answers put that kind on an owed list that survives stopping. Four misses on one kind brings up a worked example of that kind, step by step, and then he needs three clean right answers on it. Nothing locks. Under every question there is an "I genuinely don't know how to do this" link: that question is saved, you get a ntfy message, and at the end of the lesson a grown-up screen shows each saved question with its working. You go through them with him and enter your code (or clear them on the dashboard), and each of those kinds then needs three clean right answers.
* **Look.** Black, white and crimson, Swiss style. Home shows today's count, a week strip, anything still to prove, paper readiness for each of the 45 kinds of question the reasoning papers set (with how often each was set), the last 14 days, and the hidden figure.
* **Built from the real papers.** All 318 items in the 14 KS2 reasoning papers (Papers 2 and 3) from 2016 to 2019 and 2024 to 2026: 2024 to 2026 from gov.uk, 2016 to 2019 from the Department for Education archive (DERA). No tests were sat in 2020 or 2021; 2022 and 2023 are no longer published officially. The items were sorted into 45 kinds of question, and practice is weighted by how often each was set. Every answer format the papers use is supported: numbers, several blanks, tick, match, order, sort into a table, draw on a grid, scale or protractor, and written explanations. Admin tab "All question types" lists each kind, the paper items behind it and a live sample of every family. `docs/question-catalogue.md` has the same list, and `docs/learning-design.md` explains the design choices.
* **Motion.** Screens open out from where he tapped, headings type out behind a block cursor, the start button breathes. While a question is open nothing moves except the timer. Everything switches off for people who set reduced motion on their phone.
* Reward: each correct answer adds one square to a hidden figure (shapes such as a kite, trapezium or parallelogram), shown on the home screen only. He names the shape to unlock the next. Levels are plain numbers. No sounds.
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
