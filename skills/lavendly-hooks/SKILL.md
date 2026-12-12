---
name: lavendly-hooks
version: 0.2.0
priority: normal
description: |
  Video Hook Architect: decides how any Lavendly video earns attention in its opening seconds. Classifies the video, picks one or two of 37 hook techniques, weighs three directions, writes the winner into scene 1 and the cut into scene 2, and adds sparing mid-film re-hooks, through `create_workflow`.
  Use when: "make it hook", "a better opening", "people scroll past", "fix the first three seconds", "what hook should this use", "rewrite my intro", "hook ideas", "people drop off mid-video", and before scene 1 of any film another skill plans.
  Chain: runs at the plan step of lavendly-director (after `plan_video`, before `create_workflow`); genre skills (social, ads, explainer, cinematic and the rest) supply the body of the film; lavendly-cost-aware wins every spend decision; lavendly-review checks the hook after generation.
  NOT for: the full film plan (lavendly-director), posting and the post caption (lavendly-publish), invented statistics, results, testimonials or urgency, copying a specific creator's opening.
argument-hint: "[brief or existing script] [platform] [hook style: auto, a technique, or 'subtle'] [three concepts: yes or no]"
---

# Lavendly Hooks: Video Hook Architect

The opening decides whether the rest is watched. A hook is not a sentence:
it is a first frame, a first line, the first words on screen, the first
sound and the first cut, all making one promise the video keeps. This skill
decides that promise and how the opening makes it, and writes it into the
film's real scene 1 and scene 2. It never makes every video loud: a quiet
film gets a quiet, exact opening.

## Before anything else

- `get_status` and `get_ledger` once per session; `get_schema` when unsure.
  Never claim a capability from memory.
- Load lavendly-director when installed: it owns the process, this skill
  owns the opening. Without it, the Sequence below still runs end to end.
- Read the classification from what you already have: `plan_video`'s
  answer (type, format, purpose, platform, the beats), the brief, an
  existing script, the project's earlier films. Fill each slot of the
  classification card ([references/hook-brief.md](references/hook-brief.md)
  section 1). Ask one question only when a missing slot changes the hook;
  otherwise take the default in the card and say it in half a line.
- A technique the user names is used. "No hook", "subtle", "let it
  breathe" means a quiet opening (section Quiet openings below).
- Every name, product, place and story in this skill and its references is an
  example. The user's brief replaces it; never carry one into their film.

## Sequence

| Step | Call | Purpose |
|---|---|---|
| 1 | `get_status`, `get_ledger` | Capabilities, voices, credits |
| 2 | `plan_video` | The plan (or reuse the one lavendly-director already has) |
| 3 | write | Classification card: category, goal, audience, platform, tone, format, length, main message, payoff |
| 4 | `list_workflows`, `get_workflow` | The project's last three films: read scene 1's `purpose` line to avoid repeating a technique |
| 5 | write | Shortlist from the selection matrix; three distinct directions; score; pick ([references/hook-taxonomy.md](references/hook-taxonomy.md)) |
| 6 | write | The hook brief: five layers, timing, the bridge into scene 2 ([references/hook-brief.md](references/hook-brief.md)) |
| 7 | check | The quality gate below; rewrite until it passes |
| 8 | show | The hook in two lines (frame 0, first line) with the payoff it promises; three concepts only when asked |
| 9 | `create_workflow` | Scene 1 is the hook shot with `purpose` "hook: <technique ids>"; scene 2 is the bridge; each mid-video hook scene gets `purpose` "rehook: <technique ids>" ([references/mcp-calls.md](references/mcp-calls.md)) |
| 10 | `attach_track`, `set_clip_native_audio` | The spoken hook from 0.0 s, captions, the opening sound decision |
| 11 | `estimate_cost`, `generate_scene` | Through lavendly-cost-aware; scene 1 first |
| 12 | `get_scene_frame`, `quality_check` | Frame 0 of scene 1 before scene 2 is paid for |
| 13 | `edit_clip`, `split_clip` | Trim the warm-up; the editing hook |
| 14 | `create_render`, `quality_check` | Free render; the whole-film check confirms the payoff lands |

## Decision rules

### The selection matrix

Start from the row, then adjust for goal, platform and tone. These are
starting points, not fixed rules. Technique ids are in the taxonomy.

| Video category | Lead with | Pairs well with | Avoid unless the brief asks |
|---|---|---|---|
| Educational, explainer | `curiosity-gap`, `surprising-statistic` (sourced), `mistake-warning`, `bold-claim` | `pattern-interrupt` visual, `numbered-promise` | `hot-take`, `fomo-urgency` |
| Tutorial, how-to | `result-first`, `demonstration`, `problem-pain` | `how-to`, `before-after` | `mystery`, `confession` |
| Product ad, promotional | `before-after`, `demonstration`, `benefit-first`, `comparison` | `pattern-interrupt`, `problem-pain` | `surprising-statistic` without a source |
| UGC | `confession-ugc`, `relatable-situation`, `personal-experience` | `problem-pain`, `pov` | polished `creative-editing` |
| Documentary | `mystery`, `cliffhanger`, `direct-question` | `surprising-statistic` (sourced), `storytelling` | `humor`, `direct-statement` |
| Entertainment, comedy | `shock-surprise`, `humor`, `pattern-interrupt`, `cliffhanger` | `pov`, `trending-format` | `social-proof` |
| Personal brand | `pov`, `audience-callout`, `personal-experience`, `contrarian` | `insider-knowledge`, `confession` | `fomo-urgency` |
| Motivational | `emotional-connection`, `bold-claim`, `before-after` | `storytelling`, `direct-statement` | `humor` |
| B2B, professional | `problem-pain`, `social-proof` (real), `insider-knowledge` | `surprising-statistic` (sourced), `comparison` | `shock-surprise`, `hot-take` |
| News | `direct-statement`, `surprising-statistic` (sourced), `prediction` (labelled) | `direct-question` | `fomo-urgency`, `cliffhanger` that withholds the fact |
| Storytelling, short film | `mystery`, `cliffhanger`, `storytelling` | `pattern-interrupt` visual, `pov` | `numbered-promise`, `direct-statement` |
| Cinematic, art film | `mystery`, a quiet visual-only opening | `strategic silence` audio | spoken hooks over the first image |

Adjust:

- Goal: views and retention favour curiosity and tension; conversions
  favour value and proof; education favours a clear promise; community
  favours audience connection and a direct question.
- Tone: a provocative family only for a provocative brand or an opinion
  piece; never forced into neutral education.
- Format: faceless and voiceover carry the hook in the picture and the
  first line; talking head carries it in the face and the first line;
  animation and montage carry it in the first image and the first sound.
- Length: 15 s or under, one technique; 16 to 90 s, one technique plus one
  visual or editing layer; long-form, a premise with stakes in 10 to 30 s
  (an opening sequence, not a line).

### Combining

- One technique carries the promise; at most one more carries the
  attention (usually a visual or editing layer). Examples of pairs that
  work: a curiosity gap over a visual pattern interrupt; a bold claim
  proven by a demonstration in the same shot; a confession over a
  relatable pain point; a benefit-first line over a before and after cut.
- Two open questions stacked close neither. Never three techniques.

### Selection principles

1. Relevance before cleverness. The hook is about this video's subject.
2. The hook is true to the video: every promise is paid in a later scene,
   and the brief names where.
3. Never invent a statistic, a result, a testimonial, a credential, a
   customer or a deadline. A number comes from the user or a source they
   gave; otherwise use a technique that needs no number.
4. No stock openings: "Welcome back", "In today's video", "Hey guys", "Have
   you ever wondered", a logo, a title card, black, a slow establishing
   wide. Use one only when the brief gives a reason.
5. Urgency only when it is real (a real date, a real limit).
6. Controversy only when the video holds the opinion and argues it.
7. Narrative formats keep the payoff back; tutorials and ads show the
   result early. Decide which before writing.
8. The opening sounds and looks native to the platform
   ([references/hook-brief.md](references/hook-brief.md) section 4).
9. Natural, human wording: something a person would say out loud.

### Three directions, then one

Write three genuinely different directions: one curiosity-led, one
emotion or audience-led, one value, proof or result-led. Different
techniques, not rewrites of one sentence. Score each 1 to 5 on relevance,
audience appeal, clarity in the first second, originality, visual
potential, platform fit and connection to scene 2. Relevance and truth
are gates: a direction that fails either is out whatever it scores. Take
the highest total; on a tie, the one with the stronger frame 0. Keep the
scoring to yourself; show the user only the winner, unless they asked for
concepts, then show all three in one line each with the recommended one
first.

### Quiet openings

When the user wants no aggressive hook, or the film is cinematic, a
documentary or a brand film: an intentional first image (composition,
light and one movement) held 2 to 4 s, an environmental sound or silence
before the first word, and an unresolved detail the next scene answers.
That is still a hook; it is simply not loud. The narration then starts
on the cut, not at 0.0 s: attach it, then move its `startTime` with
`update_track`. Reels often work the same way: picture first, line after.

### Mid-video hooks

Attention drops again in the middle, not only at the start. A re-hook
keeps the viewer for the next seconds and the next minute, but only when
it is part of the entertainment: a turn in the story, a reveal, a laugh,
a setup the viewer wants to see paid off. It is never a trick laid on
top. Restraint first:

- Under 30 s: none; the opening carries it.
- 30 to 90 s: at most one, just before the slowest stretch.
- Longer: at most one a minute, three in any film, never two in a row.
- None where the story already pulls the viewer on; none in the last
  scene, except a loop back to the opening image.

Make it a moment the viewer enjoys: built from the film's own subject,
characters and sound, with a visible change in its first second and an
open loop a named later scene closes. No "wait for it", no "stay till the
end", no countdown. Fewer, better re-hooks beat many. Mid-film techniques
and how each looks: [references/hook-brief.md](references/hook-brief.md)
section 5.

### Existing script

Keep the message, the facts and the voice; the six-word guide is for
short-form and yields to the user's own wording. Rewrite only the opening:
replace the first sentence or move a later strong line (a result, a
number, a reveal) to the front, cut the warm-up sentences, and leave the
rest. Show the before and after of the first two lines.

### What the render can and cannot draw

- Frame 0 never depends on text, a screen, an icon, a label or a number in
  the picture: models garble them. Show the physical thing (frost on the
  phone, not the battery icon; the stain, not the bottle's label).
- The user's product, character or place photo goes in `create_workflow`
  `references` (role product, character, location) so frame 0 is drawn from
  the real thing; a person's own photo as the first frame goes in the
  shot's `image_url`.
- A spoken line on camera needs a model that makes sound (`plan_video`'s
  models.by_need, or `list_models`); native dialogue gets no burned
  captions, so the picture must carry the hook muted.

The render draws no titles or headlines. The text layer is the burned
caption of the spoken hook (style per platform), the cover frame and the
post's first line (lavendly-publish). When the user wants a separate
headline over the picture, say they add it in the Studio and write its
exact words for them. Split screens are not composited: a before and after
is a hard cut on a matched frame.

## Quality gate

Rewrite the hook before `create_workflow` until every answer is yes:

1. The first second holds something worth watching (the subject large,
   in motion or mid-expression, or a deliberate quiet image).
2. Interest is clear by 3 s on short-form, by 30 s on long-form.
3. It fits the audience, the category and the platform.
4. It reads without sound (picture and captions carry it).
5. It sounds like a person, not a template.
6. Scene 2 continues it, and a named later scene pays it off.
7. It differs from the technique the project's last film used, unless the
   series keeps one hook format on purpose.
8. A film over 30 s has at most the re-hooks it needs (mid-video hooks
   above), each a moment worth watching on its own, with a different
   technique from the opening and a named payoff.

After generation, frame 0 of scene 1 is opened with `get_scene_frame`
before scene 2 is paid for; a frame that fails gate 1 is fixed first.

## Compatibility

`attach_track` synthesizes the voiceover from `text` and the music from
`mood` plus `duration`; on a `url required` answer, upload to the Asset
Library and attach by `url` (a voiceover attached by `url` gets no burned
captions; say so).

## When to stop

- The hook would need an invented number, result, review, credential or
  deadline: say which fact is missing and use a technique that needs none,
  or ask the user for the real fact and its source.
- The brief asks to copy a specific creator's opening, voice or face:
  build the technique with original material.
- A generated person would give a testimonial or a result as real: reshape
  into a labelled dramatisation (the label goes in the post caption through
  lavendly-publish, and in the line when it fits), or build on the user's
  own footage.
- The user will record their own voice later: attach a synthesized scratch
  line for timing, and say that a recording attached by `url` loses the
  burned captions.
- `sufficient` is false or the user declines the estimate.

## UX rules

1. Show the hook as frame 0 plus the first line, and the payoff it
   promises, in two or three lines. No technique jargon unless asked.
2. Three concepts only when asked; otherwise one, decided.
3. Never interrupt a complete brief with questions; state the defaults
   taken in half a line.
4. Speak in the user's language; prompts and tool arguments in English;
   the spoken hook in the audience's language.
5. Names and links, never ids or JSON.

## Reference docs

- [references/hook-taxonomy.md](references/hook-taxonomy.md): the 37 techniques in six families, each with id, mechanism, fits, platforms, example, visual execution and when not to use it.
- [references/hook-brief.md](references/hook-brief.md): the classification card, the hook brief, the five layers mapped to Lavendly fields, timing, platform adaptation, banned prompt words, one worked example.
- [references/mcp-calls.md](references/mcp-calls.md): the call shapes for scene 1, scene 2, the spoken hook, the opening sound and the trims.
