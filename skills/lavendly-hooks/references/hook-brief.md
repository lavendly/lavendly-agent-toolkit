# The hook brief

From the brief to the first two scenes. Section 1 is the classification,
section 2 the brief the agent writes, section 3 where each layer lands on
Lavendly, section 4 timing and platforms, section 5 the words prompts
avoid, section 6 one worked example the user's film replaces.

## 1. Classification card

Fill each slot from `plan_video`, the brief, a script or the project. Take
the default when a slot is empty and the answer would not change the hook.

| Slot | Values | Default when unknown |
|---|---|---|
| Category | educational, tutorial, promotional, ad, storytelling, documentary, entertainment, product showcase, UGC, personal brand, news, explainer, motivational, cinematic, B2B | `plan_video`'s type |
| Goal | views, retention, engagement, conversions, awareness, education, storytelling, community | retention for short-form, education for explainers, conversions for ads |
| Audience | who watches, what they already know | the person the brief describes; else a general adult audience |
| Platform | TikTok, Reels, Shorts, YouTube long-form, LinkedIn, Facebook, other | the platform the brief names ("Reel", "Short", "LinkedIn"); else from the aspect: 9:16 TikTok, 16:9 YouTube, 1:1 LinkedIn |
| Tone | humorous, emotional, authoritative, provocative, cinematic, casual, informative, inspirational | the brand's or the brief's wording |
| Format | talking head, voiceover, faceless, animation, product demo, interview, montage | from the plan's shots |
| Length | seconds | the plan's total |
| Main message | one sentence | the brief's ask, in one sentence |
| Payoff | what the viewer gets, and in which scene | the plan's last or reveal scene |

## 2. The brief the agent writes

Seven parts, each one or two lines. This is internal; the user sees the
two-line summary.

1. Hook strategy: family, technique ids (one, at most two), why they fit,
   the reaction intended ("leans in to see which cup", "nods: that is me").
2. Opening scene: duration, frame 0, camera size, angle and move, the
   subject's one action, composition, light and look.
3. Spoken: the exact line, the delivery (pace, tone), when it starts and
   when it lands.
4. On-screen text: the exact words of the first caption chunk, the cover
   frame line and the post's first line; any headline the user adds in the
   Studio, with its words.
5. Audio: the first sound heard, the music entry, any silence, the sound on
   the cut.
6. Editing: the trim of the warm-up, the cut point into scene 2, speed,
   jump cuts, the transition.
7. Continuity: how scene 2 picks up the hook, and the scene that pays it
   off.

## 3. Where each layer lands on Lavendly

| Layer | Field or call | Notes |
|---|---|---|
| Visual (frame 0) | `references` for the user's product, character or place photo; `create_workflow` shot 1: `opening` (the first frame), `size`, `angle`, `move`, `light`, `place`, `stays`, the action in `prompt` | The opening image is drawn first and the clip starts from it; describe a frame worth stopping on |
| Strategy record | shot 1 `purpose`: "hook: <ids>"; shot 2 `purpose`: "bridge: <what it continues>"; a mid-video hook shot `purpose`: "rehook: <ids>" | Later films read it to vary the hook |
| Spoken, narrated | `attach_track` kind voiceover, `text` with the hook as its first sentence, `scope` film, starting at 0 (a quiet opening moves `startTime` to the cut with `update_track`) | Captions burn from it with `subtitleStyle` |
| Spoken, on camera | shot 1 `dialogue` { speaker, delivery, text } on a model that makes sound | One line per 4 to 8 s clip; no lip sync to an attached voice |
| On-screen text | the burned captions; the cover and post caption through lavendly-publish | The render draws no titles; a separate headline is added in the Studio |
| Audio | shot 1 `sound` (what is heard), `set_clip_native_audio` (`native`, `mix`, `off`), the music bed's `startTime` with `update_track` | Silence before the first word is a choice: say it in `sound` |
| Editing | `edit_clip` trim `start_ms` 300 to 600 on scene 1 (cuts the model's warm-up), `speed`, `reverse`; `split_clip` for a jump cut | Before and after is a hard cut on a matched frame; no split screen |
| Continuity | shot 2 `prompt` continues the action, the eyeline or the object of shot 1 | Name the payoff scene in the plan |

## 4. Timing and platforms

Short-form guide, not a law:

| Window | What happens |
|---|---|
| 0 to 1 s | Frame 0 already interesting: the subject large, in motion or mid-expression |
| 0 to 3 s | The hook is established: the line spoken (six words or fewer before the first full stop), the picture making the same promise |
| 3 to 5 s | The promise or the tension develops; usually the cut into scene 2 |
| After | Each scene moves toward the payoff the hook named |

Long-form: an opening sequence of 10 to 30 s that states the premise, the
stakes and why to stay, then a title moment the user adds in the Studio.

| Platform | Frame 0 | Spoken | Captions | Sound default |
|---|---|---|---|---|
| TikTok | immediate visual interest, native and casual | natural speech from 0.0 s | `tiktok` | voice plus bed, or the joke's own sound |
| Reels | composed, aesthetic, strong first image | short or none; picture first | `reels` | music-led bed with a clear first beat |
| Shorts | clear subject, promise readable in a second | the promise said plainly | `youtube` on 16:9, `tiktok` on 9:16 | voice plus bed |
| YouTube long-form | a premise image with stakes | the premise and why to stay | `youtube` | ambience, then voice |
| LinkedIn | a work setting showing the problem physically (papers, a queue, a waiting person), no legible screens or charts | the business problem or the insight | `caption` | voice, low bed; many watch muted |
| Facebook | relatable people and places, clear context | warm, plain, accessible | `caption` | voice; muted-first |

One hook is adapted per platform, never pasted identically: a second
platform gets its own line and, when the aspect changes, its own film.

## 5. Words prompts avoid

| Avoid | Write instead |
|---|---|
| cinematic, filmic, epic, stunning, beautiful, amazing | the device, the move and the thing: "phone camera, handheld, steam lifting off the cup" |
| viral, trending, masterpiece, award-winning | delete |
| 8k, 4k, hyperrealistic, highly detailed | delete; name the texture |
| dynamic, energetic, dramatic, insane | the motion: "the lid pops and spins once on the counter" |
| hook, attention-grabbing, scroll-stopping | the image that does it |

## 6. Worked example (replace with the user's film)

Brief: a 20 s TikTok explaining why ice cubes crack when dropped in a drink.

- Card: explainer, retention, curious adults, TikTok 9:16, casual and
  informative, faceless voiceover, 20 s, message "the outside warms faster
  than the inside", payoff in scene 4 (the slow-motion crack explained).
- Three directions: `curiosity-gap` with a `pattern-interrupt` macro (frame
  0 an ice cube splitting in extreme close-up; "Your ice is not cracking
  from the cold."); `relatable-situation` (a glass of juice crackling on a
  quiet kitchen table; "You have heard this sound a hundred times.");
  `demonstration` (two cubes, one cracks, one does not; "Same ice. One
  cracks."). Scores 31, 26, 29. The first wins on clarity and frame 0.
- Opening scene: 4 s, frame 0 a single cube mid-crack, macro, locked-off,
  backlit amber liquid; the crack line already running.
- Spoken: "Your ice is not cracking from the cold." at 0.0 s, calm and
  sure, landed by 2 s.
- Text: first caption chunk "Your ice is not"; cover "Why ice cracks";
  post's first line the same question.
- Audio: the crack's own sound first (`mix` 0.4), the bed enters at 1.5 s.
- Editing: trim `start_ms` 400; cut to scene 2 at 3.5 s on the second crack.
- Continuity: scene 2 pulls back to the whole glass as the cube settles;
  scene 4 pays the promise in slow motion.

## 5. Mid-video hooks

A re-hook renews the promise inside the film. It lives in the first
second of a later scene and works without sound, like the opening.

| Technique id | Mid-film form | What the scene shows first |
|---|---|---|
| cliffhanger | the section ends one beat before the answer | the action stopped at its peak, then the cut |
| curiosity-gap | a new open question about what comes next | the thing not yet explained, close |
| numbered-promise | "and the third one is the one that matters" | the third item, held back a second |
| pattern-interrupt | the rhythm breaks: a hard cut to stillness, scale or silence | a sudden size or angle change, sound dropped |
| shock-surprise | something unexpected inside the story | the surprising object or reaction, large |
| prediction | "watch what happens when" | the moment just before it happens |
| direct-question | a question to the viewer that the next scene answers | the speaker or the object, close |
| before-after | the first half of the reveal, held | the before, on a frame the after will match |
| mistake-warning | "most people stop here, and that is the mistake" | the mistake, mid-action |
| test-experiment | the second attempt, with a change | the setup of the new attempt |

Rules:

- Sparing: none under 30 s, at most one from 30 to 90 s, at most one a
  minute and three in total on longer films. If in doubt, leave it out.
- Entertaining first: the re-hook is the best moment of its section (a
  turn, a reveal, a laugh, a beautiful image), drawn from the film's own
  story. A viewer should enjoy it even without knowing it is a hook.
- No meta lines ("wait for it", "stay till the end", "you won't believe"),
  no countdowns, no effects added only to grab attention.
- Never the opening's technique; never the same re-hook twice in a row.
- Each open loop is closed by a named later scene; a re-hook with no
  payoff is a false promise.
- A narrated re-hook is the first sentence of that section's voiceover,
  six words or fewer before the first full stop.
- The music changes with it when the film has a score: a drop, a hold or a
  new section on the beat (lavendly-director owns the score).
- Example (60 s documentary): the opening is `mystery` (a lit lamp with no
  keeper); at 25 s scene 5 opens on the keeper's logbook stopping mid-line
  (`cliffhanger`), paid off in scene 8 by the last entry read aloud.

