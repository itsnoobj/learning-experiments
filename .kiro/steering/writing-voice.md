---
inclusion: fileMatch
fileMatchPattern: 'content/chapters/**'
---

# Writing voice

The title is a question. The story answers it with one scene the reader will remember. The reader should finish with the answer in one sentence and the picture of the moment that proved it.

A story is worth telling only if the reader wants to pass it on. It must be easy to share, and the reader must feel proud to know it.

This file wins on voice over batch rules. Facts rules win over everything.

## 1. Before you write, write two sentences

- **The answer:** in plain words, naming the exact mechanism the title asks about, not a nearby one.
- **The scene:** the one moment where the mechanism happens: someone chooses, refuses, speaks or stays silent.

If you cannot write the scene sentence, pick another story. If it only half fits, say so in your report.

## 2. Pick a story the reader can see

- Prefer what readers can picture with no background: a famous event, a known company, a sport, a family.
- One episode over hours or days, not a summary of decades. At most three dates, three named groups, two new terms. (92 spans 30 years and eight dates with no scene. 69 spans one minute of cockpit talk.)
- **No lesson before the story.** If the reader must learn who a people, place or old source is before the scene makes sense ("the Gauls", "Carthage", "Polybius says"), each one counts as a new term. Two or more, and you need another story. (101's Hannibal story needed Carthage, Rome, the Gauls, mountain tribes and Polybius before the march began.)
- **One story, one mission.** Before you pick, run `grep -ril "<name>" content/chapters` for the person and the event. If another mission already tells it, as story or contrast, pick another. (Eisenhower's D-Day note is 81; the Hudson landing is 78; Bezos is 25 and 74.)
- If it needs a doubtful legend, invented speech or borrowed quote, pick another.
- **Proud to share.** Pick a story with a fact most people don't know about an event they do know, or a detail that surprises: the father who warned the embassy, the misspelled name. The reader should feel smarter for knowing it and want to say "Did you know…?" at work or at dinner. A story that only proves the point, with nothing surprising in it, fails this test.

## 3. Make it land

- **Stakes early.** By paragraph two the reader knows what can be lost.
- **Tension before the turn.** Show why the wrong choice is reasonable. The priest and the Levite have good excuses. The KLM engineer asks twice, then stops.
- **One concrete anchor.** One object, number or line carries the idea: the poor man's lamb, two silver coins, "Oh, yes.", the $2 million price cut nobody would pay. Build to it and give it room.
- **Let the reader judge first.** The reader reaches the answer a beat before the text says it. David condemns the rich man, then hears "You are the man."
- **Show, then say once.** The mechanism happens in an action, not a summary. Then the last lines state the answer plainly, in the story's own terms, once.
- **Retell test.** A reader can retell the story to a friend in two sentences, with the anchor in it: "The US reorganized twice to connect the dots. Eight years later a father warned the embassy, and his son still got on a plane with a bomb." If the retelling needs a chart, a list of dates or the word "structure", pick a story with a sharper scene. (93's first two stories, a Soviet reorg and the 9/11 merger, passed every other check and failed this one.)
- **Length:** about 400 words, limit 450. Cut background first, then side episodes, then numbers. Never cut the anchor or the answer.

## 4. Do not write a template

If a phrase could be pasted into another chapter, it is a template. Vary the shape too: not every story opens on a date or ends on a quote. Banned:

- Restating the title as a question before the answer ("So why do reorgs fail? Because...").
- "This adds...", "X shows the other side/way", "Here is the key moment", "Notice two things", "That is what ownership looks like", "In plain terms".
- Puffery, stacked hedges, preachy "you should", em-dash chains, riddle endings, defensive lines answering a charge nobody made.

Before (91):

> So why do organizations win locally and fail as a whole? At Sears, each unit was paid for its own profit.

After:

> Every president agreed the price cut was a good idea. None of them would pay for it. When each unit is paid only for its own profit, work that helps the whole store belongs to nobody.

## 5. Facts and sources

- Claim only what the source shows. Add no feelings, motives or steps.
- Spell out the cause: "X stayed quiet" needs the step that made X matter.
- If there are several causes, name the others in one mid-story sentence. Do not argue it in the ending.
- Name a source once, in plain words ("Luke's gospel says…"). No "some say" or "later accounts". Do not show your fact-checking unless versions disagree on something that matters.
- For research, say what the people did, not the study's name or method.
- Numbers: round them, and make them add up.

## 6. The contrast

A short second story that teaches something new: the opposite outcome, the fix, or the same idea at a different scale. Easy to picture, at most two new names. Check its facts against the answer. End with what it adds, in words specific to these two stories. If skipping it loses nothing, replace it.

## 7. Words

- Everyday words. Explain a rare word or new group in the same sentence ("a Levite, a temple worker"). No metaphor to decode.
- Paraphrase old or translated wording. Quote word for word only when the exact words are the point, at most one quote in the key scene, and explain it in the next sentence.
- One name per idea across all sections and the quiz. Later sections add no new ideas.

## 8. Check before you commit

1. `node scripts/readability.mjs <id>`: grade 8 or below, no sentence over 30 words.
2. Devil's advocate review, as a busy, smart reader new to the story:
   1. **Answer:** Write it in one sentence. Vague or wrong means the chapter fails.
   2. **Anchor:** Name the scene and the detail you will remember tomorrow. None means the story fails. Then retell the story in two sentences. If you cannot, it fails. Last, ask: would I be proud to tell this to a friend? If not, pick another story.
   3. **Rereads:** Quote every sentence read twice and every unexplained term.
   4. **Logic:** What would a skeptic push back on ("why didn't he just…?", "what about the other cause?")
   5. **Fit:** Does the story show the title's exact mechanism? What does the contrast add?
   6. **Templates:** Quote lines that could sit in another chapter, lecture, or hedge.
   7. **Facts:** List anything changed from the source, and quiz facts now missing.

Fix every point or explain in the report why it stands.
