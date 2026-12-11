---
inclusion: fileMatch
fileMatchPattern: 'content/chapters/**'
---

# Writing voice

Every mission title is a question. The chapter exists to answer it, and the story is how the answer sticks. A reader should finish with the answer in one sentence and remember the scene that showed it. Every line should be easy on the first read.

This file wins on voice over any batch rule. Fact-checking rules win on facts.

## 1. The answer

- Before writing, state the answer in one plain sentence. Every section serves it. Cut what doesn't.
- Fit the exact question, not a nearby one. Name the mechanism the title asks about, and check the story shows that mechanism. (91's old sparrow story showed a bad target carried out well, which is Goodhart's law. The title asked why teams that each win make the whole lose.)
- Don't sell one cause as the only cause. If history shows several, name the others in one sentence and say why yours answers the question. A skeptic who knows the history must not be able to say "you left out the main reason".
- The story's last paragraph answers the title in plain words. A reader who reads only the title and that paragraph should know the answer. The principle's first sentence answers it too.
- Claim only what the story showed. No added feelings, motives or steps. No takeaway that contradicts the story's own evidence.
- Spell out the cause. "It failed because X stayed quiet" needs the step that explains why X mattered.
- If the story only half fits, say so in your report. A better-fitting story beats better wording.

## 2. Pick the story

- Prefer a story most readers already know, or can picture with no background: a famous event, a well-known company, a sport, a family.
- Pick another story if it needs more than two new institutions or foreign terms explained, or more than three dates or named groups to track.
- Use one episode. Don't bring in other episodes to set up the key moment.
- Stick to the source. Don't invent a speech or a scene. Don't move a saying from elsewhere into the scene.
- If the story only works with a doubtful legend, pick another. Don't tell the legend and then take it apart in the text.

## 3. Build the story

- **Length:** about 400 words, hard limit 450 (`check-missions` warns above 450). To cut, remove background first, then side details, then extra numbers. Never cut the key moment or the answer paragraph.
- **Context:** who, where and why it matters, in two or three sentences. For any background paragraph, ask: "Would the key moment still make sense without this?" If yes, cut it.
- **Key moment:** one clear scene where the answer happens, not just a dramatic event. The story builds to it. Don't label it ("Here is the key moment."). A fresh paragraph and plain facts make it stand out.
- **Details:** keep only the names, places and numbers the key moment needs. Round numbers ("about 68 percent"). If numbers invite arithmetic, they must add up. Don't track people by letters ("E passes it to F").
- **Order:** introduce a thing before you refer to it ("her book" needs the book first).
- **Quotes:** paraphrase old or translated wording. Quote word for word only when the exact words are the point: at most one in the key moment, with its plain meaning in the next sentence.
- **Research:** say what people in the study did, not the study's name or method.
- **Sources:** name a source once, in plain words ("The Bible tells…"). No vague sourcing ("later accounts", "some say"). Don't show your fact-checking ("translations vary") unless the versions disagree on something that matters. Don't open by doubting the source.

## 4. The contrast

A second, short story that teaches something the main story didn't.

- Add a new angle: the opposite outcome, the repair, or the same idea in a different kind of case (one person instead of a crowd).
- Make it easy to picture: work, family, sport, a familiar person. No symbols the reader has to decode. At most two new names.
- Check its facts against the answer. If it says "there was no protector", make sure there was none (92's Xerox lab had one).
- End with one or two lines on what it adds. If a reader could skip it and lose nothing, replace it.

## 5. Words and sentences

- Use everyday words. "Helped" beats "showed mercy". Replace insider and rare words ("tabernacle", "gunwale") with common ones, or explain them in the same sentence.
- Introduce new people and groups in a few words ("a Levite, a temple worker").
- No metaphor the reader must decode. If you use an image, say what it means right after.
- One idea per sentence. Aim for 20 words or fewer. Split anything over 30.
- Put the speaker first and use plain tags ("Jesus asked: …", "she said"). Active voice, concrete subjects.
- One name per idea, everywhere. Once a key idea has a name, use that exact name in every section and the quiz.
- Later sections add nothing new. The principle and move use only ideas that the story and contrast set up.

## 6. Say the point plainly

- Say the lesson directly. No ending on a riddle ("The story answers by showing who started it") and no cryptic short lines ("That is judgment, in miniature").
- Allowed: one story-specific signpost ("This is the trap."), one sharp contrast line per section ("Caring is not the same as owning."), one rhetorical question per section if the next sentence answers it.
- Keep the energy. Stakes, specifics and short lines are good. Plain does not mean flat.
- Banned: stock labels repeated across chapters, puffery ("profound", "a testament to"), preachy "you should" (use "we" or show the action), em-dash chains, stacked hedges, defensive lines that answer a charge the reader never heard, and reveals held back for effect.

Example. Before:

> Which of the three, he asked, proved to be a neighbor to the man who fell among the robbers? … The lawyer had asked where responsibility stops. The story answers by showing who started it.

After:

> Jesus asked: "Which of these three men acted like a neighbor to the man who was attacked?" … The lawyer wanted to know where his duty ends. Nobody gave the Samaritan the job. He owned the problem because he acted first.

## 7. Check before you commit

1. Run `node scripts/readability.mjs <id>`: grade 8 or below, no sentence over 30 words. This is the minimum. The script misses indirect, literary phrasing made from short words (67 scored grade 5 and was still hard to read).
2. Read the story out loud. Rewrite anything you stumble on.
3. Devil's advocate review: one hostile read by a busy, smart reader who has never heard the story.
   1. **Answer:** Write the answer to the title in one sentence. If it is vague or wrong, the chapter fails.
   2. **Key moment:** Is there one clear scene where the answer shows? Does the story build to it?
   3. **Rereads:** Quote every sentence read twice, and every unexplained term, name or vague source.
   4. **Logic:** Find what a skeptic would push back on ("why didn't he just…?", "what about the other cause?").
   5. **Fit:** Does the story show the exact mechanism in the title? Write one sentence on what the contrast adds.
   6. **Filler:** Find lines that lecture, hedge or say nothing.
   7. **Facts:** Find anything changed from the source, and anything the quiz relies on that is now missing.

The writer fixes every point, or explains in the report why it should stand.
