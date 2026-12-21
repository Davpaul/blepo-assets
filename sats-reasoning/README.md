# SATs Reasoning Practice

A WordPress plugin for daily Year 6 maths reasoning practice, built for one learner on a phone. The parent has a dashboard in wp-admin.

## Install

1. Zip the `sats-reasoning` folder (or use `sats-reasoning.zip` from the repo root) and upload it under Plugins, Add New, Upload Plugin. Activate it.
2. Open `yoursite.com/sats` (or `yoursite.com/?sats=1` if your server does not pass pretty addresses on). That address is built in (1.5.4): no page and no shortcode needed, and it does not use the theme, so nothing else on the site can get in its way. Logged-out visitors see a login form. The `[sats_reasoning]` shortcode still works on a page of your own if you want one.
3. Create a WordPress user for your son (role Subscriber). Log in as him once on his phone. He stays signed in for a year.
4. Open **SATs Reasoning** in wp-admin. Under Settings, choose him as the learner.
5. Under Reminders, set a topic, a time and the page address (it defaults to /sats).

To make it an app on his phone: open the page in Chrome (Android) and choose Add to Home screen or Install app, or in Safari (iPhone) Share, then Add to Home Screen. It opens with its own icon and no browser bar.

If you put the shortcode on your site's front page, every visitor sees only the app (or its login form). Use a separate page if you want the front page for anything else.

If you use a caching plugin, exclude the practice page from the cache, because the page carries a login token.

## What he sees

* A short **spot the facts** warm-up: tap only the facts needed. One tap on an unneeded fact marks it wrong and gives a new question. He needs one clean round before the questions start.
* Ten questions a practice, drawn from 52 question families (see `docs/question-catalogue.md`). Names, objects, numbers and contexts change every time.
* Every family climbs five stages: set up the calculation, plan then answer, work it out, step by step, show your working. Nothing is multiple choice, because the papers are not.
* **The plan builder (stages 1 and 2).** He taps the numbers he needs straight from the question and builds the sum with a keypad that never changes: digits, + − × ÷, brackets, of, %, a colon for times, round up, round down, and "Then ↵" to start the next step ("2 × 60, then 11:35 + line above + 50"). Numbers in a table or chart are typed on the keys. The app works out where his plan lands and only says whether it gets to what the question asks; it never shows the result before he has committed. Typing the answer itself, a plan with no sign, or a plan with no number from the question are all turned back with a short note. Stage 1 ends there. Stage 2 then asks him to do the calculating. Two misses shows a plan that works.
* A few kinds are not calculations (rounding limits, reading scales, ordering, primes, coordinates and similar). At stages 1 and 2 these are typed answers with a hint button.
* **Estimation round** (four families: multiplication in a story, sums and differences, division, decimals). He rounds as the question says, then calculates with the rounded numbers. The exact answer is not accepted as an estimate. After answering he sees the exact figure and how close his estimate was. These start at stage 3.
* **How sure are you?** Before every answer he taps Guessing, Think so or Certain. A right answer he called a guess counts for half. A wrong answer he was certain about counts against him more, and is flagged for you.
* **One more go.** On typed answers a wrong first try shows only where to start (the first step), never the answer. A right second try counts, but for less. A plan gets one more try after a miss, with a nudge.
* **The trick.** After every question a one-line pattern ("Hidden extra step", "Round up the remainder", "Same units") so the same few ideas keep turning up across different stories.
* From stage 4 up the countdown is strict and the answer is taken when time runs out. Time allowed shrinks as a skill improves, and harder families get more time and more practice.
* The **arithmetic paper** (long multiplication, long division, fractions, decimals, percentages, order of operations) opens once the reasoning stages are strong, or whenever you switch it on.
* **Lessons end on clean right answers.** He banks N clean answers (Settings, default 10) and must also clear every kind of question he slipped on, with two clean right answers of that kind (1.5.19; it was three in a row). A hint or a guess does not add to the count but does not wipe it either; only a wrong answer starts it again. Eight questions after his target is banked the lesson can end anyway, and whatever is still owed comes up first next time. Wrong, helped, guessed or rushed answers put that kind on an owed list that survives stopping. **Four misses on one kind locks practice** until a grown-up has taught it. The lock screen and dashboard show his answers and a worked example to teach from; unlock with your code or on the dashboard. He then gets the worked example line by line, a fresh one to try, and two clean answers to prove. The kind becomes a **weak area** that comes back in every lesson until he passes it with ease (right, on time, Certain) on three different days. Under every question there is an "I genuinely don't know how to do this" link: that question is saved, you get a ntfy message, and at the end of the lesson a grown-up screen shows each saved question with its working. You go through them with him and enter your code (or clear them on the dashboard), and each of those kinds then needs two clean right answers.
* **Levels of difficulty need mastery.** A tier of harder families opens only when 85% of the tier below has been passed unaided and in time at stage 3.
* **Look.** Black, white and crimson, Swiss style, set in space: drifting stars, grey film grain, glassy shock waves on every tap, and box borders that drift slightly out of square. Home is a minimal solar system with a planet for each group of questions and a moon for each kind. Pocket money floats as a big ticker. Tiles for today, to prove, weak areas, the space fact, difficulty and readiness open into panels.
* **Pencil and notebook.** The Apple Pencil writes anywhere on the question page. A notebook sheet opens for working out and shrinks into the corner while he answers.
* **Explanations are written, not picked.** He writes his own. The marking looks for the numbers that prove it, then he compares his with a model answer.
* **Built from the real papers.** All 318 items in the 14 KS2 reasoning papers (Papers 2 and 3) from 2016 to 2019 and 2024 to 2026: 2024 to 2026 from gov.uk, 2016 to 2019 from the Department for Education archive (DERA). No tests were sat in 2020 or 2021; 2022 and 2023 are no longer published officially. The items were sorted into 45 kinds of question, and practice is weighted by how often each was set. Every answer format the papers use is supported: numbers, several blanks, tick, match, order, sort into a table, draw on a grid, scale or protractor, and written explanations. Admin tab "All question types" lists each kind, the paper items behind it and a live sample of every family. `docs/question-catalogue.md` has the same list, and `docs/learning-design.md` explains the design choices.
* **Motion.** Between screens the red frame shrinks into a block cursor, types where he is going and opens again. Motion starts slow and quickens as he levels up. While a question is open nothing moves except the timer, and the clock starts only once the question is showing. Everything switches off for people who set reduced motion on their phone.
* Reward: each right answer reveals a few more pixels of a space fact picture (Saturn would float, a day on Venus is longer than its year, and so on). A full picture goes into his collection. Levels are plain numbers. No sounds.
* **Pocket money record** (on by default, switch off in Settings). 1p for each answer right first time without help, a daily cap of 30p and a 50p bonus for each new level. All three are settings. The server applies the cap. The plugin only records what you owe him and never pays anything. The Progress tab shows earned, paid and owed, with a Mark paid button.
* Worked examples that fade away were left out on request.

## How scoring works

Each skill has a confidence figure, not a streak. A right answer raises it, but less when it was a guess, when a hint was used, or when it was over time. A wrong answer drops it sharply. Confidence fades over weeks, so skills he has mastered come back as occasional re-checks. A skill moves up a stage only when confidence is high and he has answered enough questions at that stage. Harder families need more of both.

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
`tests/e2e.js`, `tests/e2e-lock.js`, `tests/e2e-formats.js`, `tests/e2e-typed.js`, `tests/e2e-sim.js`, `tests/e2e-hangar.js`, `tests/e2e-touch.js`, `tests/e2e-owed.js`, `tests/e2e-spot.js` and `tests/admin-smoke.js` drive the app (with reduced motion; set `MOTION=1` for full motion), and `tests/visual.js` takes screenshots of the space layer. They run in a headless browser against a mock server and need Playwright.

## Warm-up: which facts do you need? (1.5.22)

Each lesson can open with a short scene, such as a class trip or a visit to the shop. Every line is true, but only some of them answer the question, and the decoys come from the same scene and usually carry a number. He taps only the facts he needs. A tap on one he does not need ends the round, says why, and gives a new set. After a clean round he works out the answer with the facts he picked. A wrong answer shows the working, and the lesson starts either way.

## Notebook: Reset pen (1.5.23)

If the notebook stops taking his writing, the Reset pen button in its toolbar forgets any half-finished stroke, clears the Pencil's palm guard and re-fits the paper. What he has written stays. The notebook also fixes the usual cause by itself: when iPadOS swallows the end of a stroke, the next touch more than 0.7 seconds later starts fresh instead of being ignored.

## Graduation missions (1.4.0, redesigned in 1.5.0)

Mastering a tier does not open the next one on its own. A full-screen alert breaks in (red, black and white, flashing about twice a second, still for anyone who asks their device for reduced motion) and a mission begins aboard the survey ship Meridian. There is one mission per tier, five in all, each about fifteen to twenty minutes.

**The look (1.5.0).** The missions sit on the dark starfield. There are no boxes: thin corner brackets, hairlines, a ruler across the top, and on a wide screen (iPad) a radar sweep on the left and drifting readouts on the right. Words arrive one comms line at a time, with a speaker badge and the previous line fading above. Choices are numbered lines. The one main button is a red parallelogram, everything else is text. The content column is capped at 560 pixels so an iPad is not crowded.

* **Story.** Short Lifeline-style exchanges with Captain Rook, Wren the ship's computer, Sef the navigator and Tobbo the maintenance robot. Four small choices per mission, each earning a perk: an extra shield for the next flight, armour that absorbs one mistake, or a free hint.
* **Free roam.** Three times per mission he flies the scout across an open field toward a named gate. Drag to fly (the nose follows the finger, further away means more thrust), hold FIRE to break rocks, which split and leave ore. Scan beacons by hovering beside them for a hint or a shield. Nothing here can be failed: rocks only bounce the ship.
* **Maths consoles.** Two small consoles and a final two, one level above the tier (tier 1 meets two-digit multiplying, tier 4 meets ratio and mean). Scanning a distance, time to impact, lifting cargo, repairs, power, helm angles, escape pods. A wrong answer costs hull, shows the working, and gives a fresh question. Three wrong answers overheat the console, which restarts with new numbers.
* **Systems check.** Before the last console, five questions from five different topics, drawn from the typed practice families of every tier up to one above the mission and weighted toward the top two tiers. This is where each mission tests the syllabus so far, not just the tier.
* **Arcade flights.** Two scout runs in waves: a rock field, drone squadrons, gunships, lancers and mines, then (from tier 3) a meteor storm. The second run ends with the nemesis boss (see below). Drag anywhere to steer: the ship moves as the finger moves, so the finger never hides the ship. Only the white dot in the middle can be hit. A console cleared with no wrong answers arms spread shot and two nova bombs for the next run; one or two wrong answers still earn one nova. Losing is allowed. Each loss adds a shield, and after three the rocks slow down.
* **Puzzles.** A fuse board (fill a 3 by 3 grid so every row and column hits its target; any board that adds up is accepted) and a reactor code (find the rule in a sequence and key in the next three terms).
* **Checkpoints.** Every scene saves. "Save and leave" puts an Incoming banner on the home screen that picks up where he stopped.
* **The gate.** Clearing the mission opens the next tier. Untick "Graduation missions gate the tiers" in the settings to let mastery alone open tiers again.

## Saving and day-to-day comfort (1.5.25)

* **A tab left open keeps saving.** WordPress login tokens for the app run out within a day. When one has, the app fetches a fresh one and retries, so an iPad left on the page overnight does not quietly stop saving.
* **Nothing is lost offline.** Answers queue on the device as before. The game (credits, hangar, missions) now also keeps a copy on the device until the server has it, and sends it when the connection is back. Every save carries the time it was made, and the server never lets an older copy replace a newer one, so a late queued answer cannot undo later progress.
* **The game save has room to grow.** It was capped at 6,000 bytes, which months of use would have passed, after which nothing in the game would have saved. The cap is now 60,000.
* **A dropped tab resumes the lesson.** iPad Safari throws away tabs left in the background. The lesson so far is kept on the device after each question, and for three hours on the same day the start button reads "Carry on your lesson" with the count banked so far. Stop still ends the lesson for good.
* **The question clock pauses while the app is out of sight**, so a call or a notification does not cost the time bonus.
* **The screen stays on** while he is working, through the Wake Lock API, and lets go after five quiet minutes.
* **Picks up the other device.** Coming back to the home screen after ten minutes away loads anything done on the phone or iPad in the meantime.
* **Out of the way.** The sound button is now a small round icon that spells out the new mode for a moment after each tap; it used to cover a keypad key on a phone. When the notebook is shrunk into the corner, the page gets room to scroll the keypad clear of it.

## Time in the simulator, space credits and the hangar (1.5.16, 1.5.17)

After each lesson the summary offers one short flight. It never touches mastery, money or the daily goal, it is offered once per lesson, and there is no fly-again button.

* **Levels.** The simulator has eight levels. Each is a few waves (rock field, drones, crossfire, meteor storm) and from level 3 a boss core that switches to a spiral attack at half health and calls in drones. A win moves him up a level. The best score is kept.
* **How the shooter plays (1.5.24).** Built on the usual rules of the genre rather than guesswork. A tiny hitbox and big, readable bullets, so dodging is a skill and near misses (grazes) score. Enemies aim at the ship and warn before they fire: drones glow, gunships charge, lancers draw a dashed line before the beam. Relative drag steering with a speed cap, so sweeping the finger at random flies the ship into fire. Hit-stop, screen shake and layered explosions (flash, ring, fire, sparks, smoke, debris) give each kill weight. In bot tests a ship that sprays at random wins about one simulator flight in six, while one that dodges on purpose wins nearly all.
* **Upgrade cards.** After each wave the game pauses and deals three cards: twin barrels, wide spread, rapid cycle, heavy or piercing rounds, seeker missiles, a wingman, a shield cell, field repair, a nova charge or a magnet. Each has levels. Every four clean answers in the lesson earn a reroll, up to two.
* **The nemesis.** The boss is the question type he missed most in that lesson, named on screen and covered in armour plates marked with its symbols. His shots chip the plates off one at a time, then crack the core across three phases. Before it the game says how many times it caught him that day, and whether he came back and got it right. Breaking it ends in a long chain of explosions and the line that he has now seen it fall. In missions the nemesis is the console he got wrong most, or else his weakest type.
* **Threat rises while he stays untouched.** Every seven seconds without a hit, enemies fire a little faster and their shots fly quicker ("THREAT UP", six steps at most). A hit drops it back two steps. The ship starts with one straight gun; twin barrels add more.
* **Power-ups come from the lesson.** Spread shot for three clean answers (two thin side shots at half damage; the Wide spread card makes it four at full damage) (right, no hint, not "don't know"), rapid fire for five clean answers inside the time, an extra shield at four clean and another at eight, and one nova bomb for each clean answer he marked Certain, up to three. The summary card lists what he has earned and what the rest need, before he flies.
* **Space credits.** A flight pays its score divided by ten, five for each gold chip picked up, forty for breaking the core and ten for a win. A graduation mission pays 100 plus 50 per tier the first time it is cleared.
* **Hangar.** A tile on the home screen opens the ship builder. Seven parts to change: frame (5), wings (6), engines (4), paint (9), trim (7), exhaust (5) and decal (6). The first of each is free; the rest cost 30 to 450 credits. A part is bought once and can be swapped back any time. Every part is a look only, so a better lesson flies a stronger ship but a richer hangar never does. The fitted ship is used in the simulator, the missions and free roam.
* **The showroom (1.5.29).** On top of the original parts, which stay open to buy at their old prices, 28 flashier parts unlock at learning milestones and then cost 200 to 4,000 credits, about 42,000 in all, so there is something to aim for right up to the SATs. Milestones: lessons finished, kinds of question mastered, best run of days, graduation missions passed, nemeses broken, simulator level reached and weak areas cleared. A locked part shows as a dark silhouette with its milestone and progress ("Master 30 kinds of question. 12 of 30 so far") and cannot be tried on. The showroom adds the Manta and Warden frames, Raptor wings, a hex engine array, living paints (liquid chrome with a sweeping shine, molten, nebula with drifting gas and stars, hologram), neon and rainbow trims, comet and rainbow exhausts, new decals, and a new Aura slot: stardust, a light wake, twin satellites, a halo and a force field. Parts from 1,000 credits are tagged Rare and from 2,500 Legendary. The home tile shows what is new or the next unlock, the lesson summary says what has just unlocked, and new parts wear a New tag until he has looked at them. Every tile is a small live preview, so animated parts show.

## First visit taster (1.5.3)

The first time he opens the app, with no practice on record, a gentle alert brings in a five minute taster mission, Cadet Intake: a short story with one choice, a few seconds of free roam to fetch a drifting crate, a two question cargo console and a fuse puzzle. It ends with "Now off to the Academy with you." and nothing in it can lock him out or change his tiers. A Skip link in the corner ends it early. Anyone who has already practised never sees it.

## Sound (1.4.0)

All sound is synthesised in the browser, so there are no audio files. The music is an original loop in D minor at 76 bpm: slow pads, a low arpeggio and a rumbling bass, in the dark synth style of 80s film scores. Practice screens and the first story scene use that slow piece. From the alert onward (1.5.0) the mission plays a second score: a choir-like pad, a driving string ostinato, taiko and snare, and a rising heroic theme, at 92 to 124 bpm depending on the scene (gentle for open space, fullest for flights). Buttons, keys, the confidence taps, right and wrong answers and screen changes each have a small effect. Nothing plays until his first tap. The button in the bottom right cycles music and effects, effects only, and off, and remembers the choice on that device.

## Different routes to an answer

In the plan builder (stages 1 and 2) the app checks where the plan lands, not how it is written. 7 × 4 then 50 − the line above, 50 − 7 × 4 in one line, and 4 × 7 first all pass. Any line of the plan may reach the answer. At "work it out" and "show your working" only the final answer is marked, so any method is fine. Stage 4 is the exception: it asks for particular intermediate values, so it follows one route by design.
