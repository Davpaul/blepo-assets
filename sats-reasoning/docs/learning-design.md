# Learning design notes

What the app does and why. Each point is marked **Evidence** (from a source I could read or find in search results), or **Judgement** (my own call, not a research finding). Several key sources were not readable from the build environment, so treat the evidence column as a pointer for you to check, not as proof.

## Lesson length

**Judgement, modelled on Duolingo's pattern.** A practice ends when he has banked a set number of right answers (default 10). A wrong answer does not count, and the same skill comes back a few questions later. It stops at about 1.7 times the target so he is never stuck. This answers the "will he stop at six?" worry: stopping is by right answers, not by question count.

## Streaks and daily goals

**Evidence (company data, not peer reviewed).** Duolingo has reported that making a streak easier to keep raised how many users held one, and its own blog describes the daily goal and streak as core habit tools. I found this in Duolingo's own blog posts about streaks. I have no link to give you, so search their blog for "streak".
**Evidence (caution).** A 2022 case study of gamification found that lost streaks can demotivate. [arXiv 2203.16175](https://arxiv.org/abs/2203.16175). So a day counts when the goal is met, today never breaks the streak while it is still open, and there is no punishing screen for a missed day.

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
