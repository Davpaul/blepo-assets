# Learning design notes

What the app does and why. Each point is marked **Evidence** (from a source I could read or find in search results), or **Judgement** (my own call, not a research finding). Several key sources were not readable from the build environment, so treat the evidence column as a pointer for you to check, not as proof.

## No safety net

**Judgement, from you.** A practice has no question limit. It ends when he has banked N clean right answers and has cleared every kind of question he slipped on. A clean answer is right first time, unaided, and not tagged "guessing". Any kind of question he gets wrong, needs a hint for, or guesses on goes on an owed list, and it only comes off after three clean right answers in a row of that kind (different numbers each time). The list survives stopping and restarting, so quitting does not clear it.

If he misses one kind four times (adjustable), practice locks, you get a notification, and only a grown-up can clear it. Clearing sends that skill back to the first stage. This is the "ask a human" rule.

There is research support for the general idea that effortful, error-prone practice sticks better than easy success (the "desirable difficulties" work of Bjork and colleagues), but I did not read a source on this exact rule, so call the three-clean rule my design.

## What was taken out

Engagement features that exist to bring people back rather than to teach have been removed: no badges, no bonus points for a perfect lesson, no streak counter or streak language. Kept: the daily goal and the week strip as a plain record, the rank levels and the mystery picture you asked for, and the pocket money record. The picture and ranks are still rewards, so if you want them gone too, say so.

## Spacing, mixing and retrieval

**Evidence.** Spacing and interleaving help mathematics learning. Rohrer and Hartwig's work on spaced and interleaved maths practice (search the authors' names); a 2025 meta-analysis found a smaller but positive effect of spaced practice in maths. ERIC record EJ1478558. Retrieval-only practice has weaker evidence in maths.
**In the app.** Skills he has mastered come back for re-checks, confidence decays over days, and the picker avoids repeating a topic back to back.

## Calibration

**Judgement.** The "how sure are you" tap before each answer is there to separate lucky guesses from understanding, and to show him when he is confident and wrong. It is my design choice. The research I found does not test this exact feature.

## Support that fades

**Evidence (general).** Structured, explicit support that is withdrawn as skill grows is a standard finding in maths teaching. The Education Endowment Foundation's maths guidance for KS2 and KS3 is the best single summary. [EEF guidance](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/maths-ks-2-3). The page was blocked to my fetch tool, so I have not checked its eight recommendations line by line.
**In the app.** Five stages from choosing the answer to showing full working, less time as a skill is mastered, hard countdown only from stage 4.

## Question design

**Evidence.** The test framework groups Year 6 content into strands with codes like 6N2 and 6G4a, and about half the marks come from Year 6 content. [DfE KS2 maths framework](https://www.gov.uk/government/publications/key-stage-2-mathematics-test-framework). The coverage table in `question-catalogue.md` maps every question type to those codes.
**Not covered:** drawing and measuring with instruments, and constructing graphs. See the catalogue.

## Satisfying UI, serious questions

**Judgement.** The questions are plain and the clock is the only motion on the question screen. The space theme, planets, week strip, flight log and badges sit around the questions, not inside them. No sounds. This follows your instruction to keep exam pressure intact.

## Money

**Judgement.** Rewards are capped and recorded, never paid by the plugin. EEF's caution about parent involvement in homework suggests keeping this light.
