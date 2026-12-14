# Learning design notes

What the app does and why. Each point is marked **Evidence** (from a source I could read or find in search results), or **Judgement** (my own call, not a research finding). Several key sources were not readable from the build environment, so treat the evidence column as a pointer for you to check, not as proof.

## No safety net

**Judgement, from you.** A practice has no question limit. It ends when he has banked N clean right answers and has cleared every kind of question he slipped on. A clean answer is right first time, unaided, and not tagged "guessing". Any kind of question he gets wrong, needs a hint for, or guesses on goes on an owed list, and it only comes off after three clean right answers in a row of that kind (different numbers each time). The list survives stopping and restarting, so quitting does not clear it.

If he gets one kind wrong four times in a lesson (adjustable), the app stops and walks him through a fresh example of that kind: the plan, then each line of working revealed one tap at a time, then the trick. He then needs three clean right answers on it himself. Nothing locks and you are not needed.

The one exception is the "I genuinely don't know how to do this" link under every question. It needs two taps so it is never hit by accident. The question is saved for you, you get a notification, and that kind is left out for the rest of the lesson (it does not count towards the four wrong). When he has banked his answers and cleared his owed list, the app shows a grown-up screen with each saved question, its answer and full working. Go through them with him, then enter your code (or clear them on the dashboard). Each of those kinds then needs three clean right answers from him before the lesson can end. If you are not around, he can leave it, but the next lesson starts with the grown-up screen.

There is research support for the general idea that effortful, error-prone practice sticks better than easy success (the "desirable difficulties" work of Bjork and colleagues), but I did not read a source on this exact rule, so call the three-clean rule my design.

## What was taken out

Engagement features that exist to bring people back rather than to teach have been removed: no badges, no bonus points for a perfect lesson, no streak counter or streak language. Kept: the daily goal and the week strip as a plain record, plain numbered levels, the hidden figure (one square per right answer; the figures are shapes he should be able to name in a paper, such as a trapezium or a kite), and the pocket money record.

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
**Answer formats.** The papers are answered by typing numbers, filling several blanks, ticking, matching, ordering, sorting into tables, drawing on grids, scales and protractors, and writing explanations. The app takes all of these. An explanation counts as fully right only if he picks the right reason and his own words mention the numbers that prove it.
**Taken out.** Three families that no paper asked for or that belong to Key stage 3 (equations with unknowns on both sides, finding a term's position from a rule, percentage increase).

## Look

**Judgement, from your brief.** Black background, white Inter type (a neo-grotesque bundled with the plugin so it looks the same on every phone), crimson for marks and actions, a thin crimson frame, hairline rules instead of boxes, and faint film grain. Screens open out from where he tapped, headings type out behind a red block cursor, and the start button breathes. The question screen keeps still apart from the timer. All motion stops for anyone who turns on reduced motion. No sounds.

## Money

**Judgement.** Rewards are capped and recorded, never paid by the plugin. EEF's caution about parent involvement in homework suggests keeping this light.
