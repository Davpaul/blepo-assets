# SATs Reasoning Practice

A WordPress plugin for daily Year 6 maths reasoning practice, built for one learner on a phone. The parent has a dashboard in wp-admin.

## Install

1. Zip the `sats-reasoning` folder (or use `sats-reasoning.zip` from the repo root) and upload it under Plugins, Add New, Upload Plugin. Activate it.
2. Create a page and put `[sats_reasoning]` on it.
3. Create a WordPress user for your son (role Subscriber). Log in as him once on his phone. He stays signed in for a year.
4. Open **SATs Reasoning** in wp-admin. Under Settings, choose him as the learner.
5. Under Reminders, set a topic, a time and the page address (see below).

If you use a caching plugin, exclude the practice page from the cache, because the page carries a login token.

## What he sees

* A short **spot the facts** warm-up: tap only the facts needed. One tap on an unneeded fact marks it wrong and gives a new question. He needs one clean round before the questions start.
* Ten questions a practice, drawn from 52 question families (see `docs/question-catalogue.md`). Names, objects, numbers and contexts change every time.
* Every family climbs five stages: pick the answer, pick the plan then answer, type the answer, fill in steps, show working. Stage 1 hides the choices until he taps to show them, and an answer given within a few seconds counts for very little, so guessing does not pay.
* **Estimation** questions start at stage 3: round, then calculate, then compare the estimate with the exact answer.
* From stage 4 up the countdown is strict and the answer is taken when time runs out. Time allowed shrinks as a skill improves, and harder families get more time and more practice.
* The **arithmetic paper** (long multiplication, long division, fractions, decimals, percentages, order of operations) opens once the reasoning stages are strong, or whenever you switch it on.
* Reward: each correct answer adds one pixel to a hidden picture, shown on the home screen only. He names the picture to unlock the next. There are levels, and no sounds or animation anywhere.

## How scoring works

Each skill has a confidence figure, not a streak. A right answer raises it, but less when it could be a guess (multiple choice), when a hint was used, or when it was over time. A wrong answer drops it sharply. Confidence fades over weeks, so skills he has mastered come back as occasional re-checks. A skill moves up a stage only when confidence is high and he has answered enough questions at that stage. Harder families need more of both.

## Reminders (ntfy)

1. Install the ntfy app on your phone and subscribe to a topic name that is hard to guess.
2. In the plugin: Reminders tab, switch on, enter the same topic, a first reminder time, a stop time and a repeat interval in minutes.
3. From the first reminder time the plugin repeats until the daily goal is met or the stop time passes. When he finishes, you get a short "done" message.

WordPress runs scheduled jobs only when the site gets a visit. For exact timing, add a server cron job that requests `/wp-cron.php` every five minutes and set `DISABLE_WP_CRON` to `true`.

## Updating without losing anything

Answers live in two database tables (`srp_attempts`, `srp_mastery`). Replace the plugin files with a newer version and the tables are extended, never emptied. Question families live in the plugin files, so new ones appear with an update. If an update changes the scoring rules, press **Recalculate scores from history** on the Progress tab. You can also add your own question families without code on the Custom questions tab.

## Tests

```
node tests/generate.test.js     # generates 400 questions per family and checks answers, options and text
node tests/catalogue.js         # rebuilds docs/question-catalogue.md
```
`tests/e2e.js` and `tests/admin-smoke.js` drive the app in a headless browser against a mock server and need Playwright.
