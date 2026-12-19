# Learning design notes

What the app does and why. Each point is marked **Evidence** (from a source I could read or find in search results), or **Judgement** (my own call, not a research finding). Several key sources were not readable from the build environment, so treat the evidence column as a pointer for you to check, not as proof.

## No safety net

**Judgement, from you.** A practice ends when he has banked N clean right answers and has cleared every kind of question he slipped on, or when he is eight questions past his target, in which case whatever is still owed carries to the next lesson. A clean answer is right first time, unaided, and not tagged "guessing". Any kind of question he gets wrong, needs a hint for, or guesses on goes on an owed list, and it only comes off after two clean right answers of that kind (different numbers each time). Only a wrong answer resets the count; a hint or a guess simply does not add to it. The list survives stopping and restarting, so quitting does not clear it.

Until 1.5.19 this was three clean answers in a row, with any slip resetting the count and no way to end the lesson until the list was clear. Coming back to a kind after a mistake is the useful part, and two is enough to show the fix held with fresh numbers. Three in a row, plus a lesson that could not end, turned a bad patch into a trap, and a frustrated child learns less.

**Four wrong locks practice.** If he gets one kind wrong four times (adjustable), practice locks and you get a notification. The lock screen and the dashboard show every answer he gave, his working, and a fresh example with full working to teach from. Nothing gets past it without you: unlock with your code on his device or on the dashboard. The lock survives closing the app.

After the unlock he sees the worked example again, one line per tap, then the trick, then a fresh question of that kind on his own. The kind is owed two clean right answers, and it becomes a **weak area**. Up to three weak areas come back in every lesson. One comes off the list only when he gets it right, unaided, on time and tapped Certain, on three different days. A wrong answer starts the count again.

The one exception is the "I genuinely don't know how to do this" link under every question. It needs two taps so it is never hit by accident. The question is saved for you, you get a notification, and that kind is left out for the rest of the lesson (it does not count towards the lock). When he has banked his answers and cleared his owed list, the app shows a grown-up screen with each saved question, its answer and full working. Go through them with him, then enter your code (or clear them on the dashboard). Each of those kinds then needs two clean right answers from him. If you are not around, he can leave it, but the next lesson starts with the grown-up screen.

There is research support for the general idea that effortful, error-prone practice sticks better than easy success (the "desirable difficulties" work of Bjork and colleagues), but I did not read a source on this exact rule, so call the three-clean rule my design.

## Levels of difficulty need mastery

**Judgement.** Question families sit in five tiers. A tier opens only when 85% of the families in the tier below have been passed at stage 3 (work it out and type the answer, unaided, in time, with high confidence), which moves them to stage 4 or 5. Version 1.1 opened the next tier much earlier (70% at stage 3 after three tries, and one tier ahead), which was not mastery. Within a family the five stages already needed a high confidence score and enough answers before moving up, and a run of misses moves a family back down a stage.

## What was taken out

Engagement features that exist to bring people back rather than to teach have been removed: no badges, no bonus points for a perfect lesson, no streak counter or streak language. Kept: the daily goal and the week strip as a plain record, plain numbered levels, the space fact picture (each right answer reveals a few more pixels; a full picture is a true space fact with the numbers in it, kept in a collection), and the pocket money record.

## Spacing, mixing and retrieval

**Evidence.** Spacing and interleaving help mathematics learning. Rohrer and Hartwig's work on spaced and interleaved maths practice (search the authors' names); a 2025 meta-analysis found a smaller but positive effect of spaced practice in maths. ERIC record EJ1478558. Retrieval-only practice has weaker evidence in maths.
**In the app.** Skills he has mastered come back for re-checks, confidence decays over days, and the picker avoids repeating a topic back to back.

## Calibration

**Judgement.** The "how sure are you" tap before each answer is there to separate lucky guesses from understanding, and to show him when he is confident and wrong. It is my design choice. The research I found does not test this exact feature.

## Support that fades

**Evidence (general).** Structured, explicit support that is withdrawn as skill grows is a standard finding in maths teaching. The Education Endowment Foundation's maths guidance for KS2 and KS3 is the best single summary. [EEF guidance](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/maths-ks-2-3). The page was blocked to my fetch tool, so I have not checked its eight recommendations line by line.
**In the app.** Five stages from choosing the answer to showing full working, less time as a skill is mastered, hard countdown only from stage 4.

## Question design

**Evidence.** All 318 items in the 14 reasoning papers from 2016 to 2019 and 2024 to 2026 were read and sorted into 45 kinds of question. The kinds were built from the items, not from a curriculum list, and practice is weighted by how often each kind was set. Sources: the gov.uk past test materials collection for 2024 to 2026, and the Standards and Testing Agency originals kept in the Department for Education's archive (DERA) for 2016 to 2019. There were no tests in 2020 or 2021; 2022 and 2023 are no longer published officially and were not used. See `question-catalogue.md`.
**Year labels.** Codes such as 3N2a or 5F4 name the school year a topic is first taught. There is only one test, at the end of Year 6, and it draws on everything from Year 3 up. The app labels questions by the kind of question the papers set, not by year.
**Answer formats.** The papers are answered by typing numbers, filling several blanks, ticking, matching, ordering, sorting into tables, drawing on grids, scales and protractors, and writing explanations. The app takes all of these. Explanations are written, never picked: picking from a list invited copying one out. The marking looks for the numbers or ideas that prove the point. If it finds them, he reads the model answer and says honestly whether his says the same. If not, he gets one more go with a nudge to use the numbers.
**Taken out.** Three families that no paper asked for or that belong to Key stage 3 (equations with unknowns on both sides, finding a term's position from a rule, percentage increase).

## Look

**Judgement, from your brief.** Black background, white Inter type (a neo-grotesque bundled with the plugin so it looks the same on every phone), crimson for marks and actions, and a thin crimson frame. Behind everything: slowly drifting stars and desaturated (grey only) animated film grain, drawn on one canvas.

* **Taps** send out a thin glassy shock wave. It stirs the grain most, nudges the stars, and gently pushes the floating boxes on screen, which drift back. When a screen is leaving, its parts are pushed away from the tap and blur out.
* **Between screens** the red frame shrinks into a block cursor, blinks, types where he is going ("Q4 · Rounding", "Worked example"), then opens out again.
* **Weightless boxes.** Home, panels and menus use hairline borders that drift a pixel or two out of square, like rope floating in space.
* **Home** is a minimal solar system. Each group of questions is a planet (Number is Jupiter, Fractions Saturn, Geometry Uranus, Measures Mars, Statistics Neptune, Algebra Venus, Ratio Mercury). Each kind of question is a moon: white when ready, red when weak, outline when not proved yet. Tap a planet for the detail. Pocket money is a large ticker with a sparkline; the digits after the pennies drift like a stock price and mean nothing. Everything else is a tile that opens into a panel.
* **Tempo.** Motion starts slow and gets quicker as his level and tier rise, down to about half the time.
* **The question screen stays serious.** It is still apart from the timer and the transition into it. The clock starts only once the question is on screen.
* All motion stops for anyone who turns on reduced motion. No sounds.

## Pencil and notebook

**Judgement.** On an iPad the Apple Pencil writes straight onto the question page, like jotting on the paper. Fingers still tap and scroll, and the Pencil still writes into answer boxes through iPad Scribble. The Notebook button opens a full sheet of squared paper for pen or finger, with undo, clear and red ink. "Shrink" scales the whole page, ink and all, into a thumbnail in the corner so he can read the question and enter his answer; a tap brings it back. A fresh page starts with each question. At stage 5, writing in the notebook counts as showing working.

## Money

**Judgement.** Rewards are capped and recorded, never paid by the plugin. EEF's caution about parent involvement in homework suggests keeping this light.

## Planning without multiple choice (1.3.0)

The first two stages used to offer four answers, then four written plans. He found the screen unclear, and the papers never offer choices, so both went. Stages 1 and 2 now ask him to build the calculation himself. He taps numbers in the question and adds signs from a keypad that is the same on every question, so the tools give nothing away. Multi-step work uses "Then ↵" and "line ↑", which is how a time question becomes "2 × 60, then start time + line above + 50". The app checks the value his plan reaches against the answer, so any correct route counts, not just the one in the mark scheme.

Free writing that the app interprets ("I'd times it by 60") was considered and left out. Understanding loose sentences needs an outside AI service, which would send his writing off the site. Pencil and Scribble still write into every typed box and the notebook.

## Missions as the tier exit (1.4.0, revised 1.5.0)

The next tier opens when a mission is cleared, not only when the tier is mastered. Mastery is the evidence that he is ready. The mission is the occasion: a short, tense, story-led test that uses the same skills in a different setting, which is a fair check that the skill has transferred and is not tied to the practice screens. The maths in a mission is generated fresh each attempt, never copied from a paper, and every wrong answer shows its working before a new question is given.

A mission should check the whole syllabus he has met, not only the tier he has just finished. From 1.5.0 the themed consoles run one level above the tier, and a five-question systems check draws one question from each of five topics across every tier up to that level, weighted to the top two. A child with good arithmetic will find tier one quick, and the check is there to make sure the harder topics are touched early. The check only uses families with a typed numeric answer, so it runs in the same console as the rest.

Failure is kept cheap on purpose. Every scene is a checkpoint, a lost flight is retried with an extra shield, and a console that overheats restarts with new numbers. The only costs are a few minutes and the loss of a perk. Hints are free to start with and cost a little hull after that. The flying and puzzles are a break from calculating, and each puzzle still needs arithmetic (sums to a target, and a sequence rule).

Sound is on by default after his first tap and can be switched off from the corner button. It is synthesised, original, and kept quiet enough to sit under a voice in the room.

## Credits and power-ups (1.5.17)

Power-ups in the simulator come only from how the lesson went, and only from the habits worth having: answering without a hint, inside the time, and being sure when right. Marking Certain on a right answer earns a nova bomb, so honest confidence pays and guessing Certain on a wrong one earns nothing. The card shows what is still to earn before he flies, which makes the link visible.

The boss is the thing he struggled with. The lesson's most-missed question type becomes the nemesis, so the end of the session turns the hardest moment into the one he gets to win. If he answered it correctly after missing it, the game says so, which ties the victory to the recovery in the lesson and not to luck in the arcade. The cards after each wave give a small choice every minute, and rerolls come from clean answers, so the lesson still decides how strong the run can get.

Credits buy looks, not strength. If parts made the ship stronger, flying well would matter more than answering well, and the incentive would point the wrong way. Credits come from the flight score and the missions, so the hangar rewards turning up and finishing. There is still one flight per lesson, so the arcade cannot crowd out the maths.

## Pace to the tests (1.5.0 estimate)

A tier opens when 85 percent of its families reach stage 4, and each tier then needs its mission. The families per tier are 11, 53, 79, 34 and 2, so tier 3 is the long one. A simulation using the real engine (the same question picker, stage rules and tier gate; a child who answers 82 to 95 percent right at tier 1 falling to 62 to 74 percent at tier 4; five practice days a week; arithmetic mixed in) gives these median dates from 14 December 2026:

| Questions a day, 5 days a week | Tier 1 open to 2 | Tier 2 to 3 | Tier 3 to 4 | Where he is on 15 April |
|---|---|---|---|---|
| 10 | mid Dec to early Jan | mid Feb to mid Mar | after SATs | tier 3, 10 to 19 of 68 |
| 15 | late Dec | early Feb to mid Feb | Jun | tier 3, 34 to 50 of 68 |
| 20 | late Dec | late Jan to Feb | Apr to May | tier 3, 53 to 63 of 68 |

So the bank does not run out before April. The reverse is the risk: at ten a day he is still inside tier 3 at the test, and tiers 4 and 5 and their missions are out of reach. This is a model with assumed accuracy, not his data, so check the admin dashboard after a few weeks and re-run the estimate. The levers are the daily goal, the 85 percent bar, and the mission gate setting.

From 1.5.2 the stock daily goal is 20 right answers, about 25 questions, and an install still on the old stock value of 10 moves to 20 once. At 25 questions a day on six days a week the same model has tier 3 done around early March and tier 4 under way by mid April. At five days a week tier 3 finishes in late April. There is no separate weekly goal: the week strip on the home screen counts the days he met the daily one.
