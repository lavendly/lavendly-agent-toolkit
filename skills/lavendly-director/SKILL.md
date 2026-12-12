---
name: lavendly-director
version: 0.2.0
priority: normal
description: |
  Direct a 15 to 90 s video of any format (ad, demo, tutorial, explainer, documentary, story, music video, social) on the Lavendly MCP: set the intent and continuity mode, lock the hero, plan each shot and what it hands to the next, write a still and a motion prompt per shot, plan the sound, cut, check each asset, each cut and the whole video against the intent, make the smallest repair.
  Use when: "a video ad for my thermos", "direct this", "same product in every scene", "a tutorial people can follow", "the clips do not fit together", "it looks like AI", or any brief where look, continuity and a finished edit matter more than speed.
  Chain: lavendly-multi-clip is the fast path for pasted anchors and no hero asset; lavendly-storyteller covers one shot under 12 s; lavendly-review owns the quality loop; lavendly-publish posts; lavendly-cost-aware owns spend approval.
  NOT for: one-shot clips, posting, films over 90 s (propose two), talking-head interviews, or media pasted into the chat (upload, then `list_assets`).
argument-hint: "[brief] [hero asset url or 'generate the hero'] [duration 15..90] [aspect] [voice or 'native sound']"
---

# Lavendly Director

A video is not a stack of attractive clips. It is a hero that stays itself in
every shot, light in one world, a camera that moves for a reason, sound
designed for the whole piece, and a cut that delivers what the video
promised: a payoff for a film, a readable product and a next step for an ad,
a finished result for a tutorial, a resolved last section for a music video.
This skill gives the agent that judgment and the exact calls for Lavendly.

## Before anything else

- `get_status` once per session; never claim or deny a capability from memory.
- `get_ledger`; every spend is measured against the available credits.
- Never invent a tool, an argument or a model id. `get_schema` when in doubt.
- `plan_video` with the brief as the user wrote it (free): it reads the type,
  format, beats, model and price and answers ask, confirm or go. Ask only
  what it asks; otherwise decide and say what you assumed in one line. Also
  read the brief for the hero (product or character), the feeling, what must
  be shown, how it should end, the sound, assets the user already has.
- Load the genre skill when installed (lavendly-ads, -cinematic, -music-video,
  -animation, -motion-design, -explainer, -social, -places, -series; with
  -models and -characters). This skill stays the process.
- Every name, product, place and story in this skill and its references is an
  example. The user's brief replaces it; never carry one into their film.

## Sequence

| Step | Call | Purpose |
|---|---|---|
| 1 | `plan_video`, `get_status`, `get_ledger` | The plan and its decision (ask, confirm, go), capabilities, credits |
| 2 | write | Intent card: type, objective, structure, must show, ending, sound, continuity mode, the hero's locked description ([references/video-types.md](references/video-types.md)) |
| 3 | write | Sequence plan: shots of 4, 6 or 8 s grouped under 1 to 6 headings (place and time), as many shots as the length needs (a 60 s video is about 10), each with purpose, action and outcome, what it takes from the previous shot and hands to the next, plus the continuity ledger ([references/sequence-plan.md](references/sequence-plan.md)) |
| 4 | write | Per shot: a still-frame prompt (the opening) and a motion prompt (the clip), in the structure from [references/prompt-anchors.md](references/prompt-anchors.md) |
| 5 | show | The intent card, the shot list and the hero description to the user; wait for "go" |
| 6 | `list_assets`, `import_asset` | The hero image and any style plate the user supplied: already in Lavendly, `list_assets` (show the name when more than one fits); a public URL, `import_asset`; use the returned url as is |
| 7 | `create_workflow` | The plan's `create_workflow_args` (skill, aspect, model, the plan itself, the hero as a reference) with your `shots: [{prompt, duration}]` in order, `project_name` when named, `idempotency_key` |
| 8 | `set_scene_plan` | Collect, per scene in order, from the `create_workflow` reply (or `list_sequences` later): the group, the image node (`img_` prefix) and the clip node (`vid_` prefix); `get_workflow` only for a scene you will edit. Then store the plan, per clip node: `heading` (the plan's heading word for word), `present` (exactly who is seen), `hands_off`. A later session starts with `get_scene_plan` |
| 9 | `update_workflow` | Set each image node's `prompt` to the still-frame prompt; add one reference node for the hero and wire it into every clip and every image node (see [references/mcp-calls.md](references/mcp-calls.md)) |
| 10 | `set_clip_native_audio` | Per clip: `native` for scenes with on-screen sound or dialogue, `mix` under narration, `off` for a music edit |
| 11 | `attach_track`, `get_workflow_audio` | Narration (one voice, captions via `subtitleStyle`) and one score (`ducking: true`), both with `"scope": "film"`, confirmed with `get_workflow_audio` to reach every clip (only if not, `update_workflow` edges to the missing clips); `fade_out_ms` on the music node |
| 12 | `estimate_cost` | Announce in one line: shots, model by its display name, clip credits, opening image credits (a number), voice and music synthesis charged separately when attached, total, balance after; get approval. A paid call refused with `approval_required` charged nothing: ask, then call again with `max_credits` |
| 13 | `generate_scene` | Scene by scene in order (`node_id`), so each scene can be checked before the next is paid for; `max_credits` is that scene's line of `per_scene` plus its opening image |
| 14 | `get_generation_status`, `get_scene_frame` | Silent polling; a frame per scene as it lands; update the ledger from its last frame |
| 15 | `quality_check`, `get_scene_frame` | On a long film read `list_sequences` first. Each scene (level A), then its cut (level B): `quality_check` with `previous_node_id`, `same_scene` (same heading) and `present`; report each finding with its why and fix, and open both boundary frames before paying for a re-roll on a high one |
| 16 | `edit_clip`, `split_clip`, `move_clip` | On a long film read `list_sequences` first. The cut: trims, fades for a dip to black, order (clips play back to back), an overlap plus matching fades for a dissolve |
| 17 | `create_render` | Free; `get_render` until done |
| 18 | `quality_check`, `get_workflow_audio` | The whole video (level C) against the intent card, with its measured `loudness`; repair, render again, re-check; deliver only when `delivery.ready` is true: link, length, what the viewer will see, any finding the user accepted; "captions requested" (ask the user to check), never "captions are on" |

## Decision rules

### Intent before rules

- Every rule below is applied through the intent card and its continuity
  mode (strict, flexible, discontinuous). A deviation is an error only when
  it breaks the card; a music video's wardrobe change or a social clip's
  jump cut can be the point. Priorities by type and the test for "choice or
  error" are in [references/video-types.md](references/video-types.md).
- Do not force film conventions on a video that does not need them: a
  tutorial opens on the goal and ends on the result, a social clip has no
  establishing shot, a montage has no physical continuity.

### Hero lock

- The hero is the one thing that must never change (for example a thermos, a
  bottle, a character). Write its description once, 1 to 2 sentences, observable
  only (shape, material, colour, size cues, one distinguishing mark), and
  paste it verbatim into every still-frame prompt with the words "from the
  reference" (opening images are made from text alone). In the motion prompt
  name the hero by its short name and lock it in one sentence; repeat the
  full block only when the hero enters during the shot.
- A supplied image is the reference. With none, generate one: the first
  scene's opening image becomes the hero sheet once the user approves it
  (step 14 for scene 1 before any other scene is paid for).
- The reference node is wired into every clip, within the model's cap (4 on
  Seedance and Wan 2.6 and 2.7, 2 on the others, none on Veo 3.1 Lite, where
  a referenced scene is skipped uncharged and the render still says done).
  Give each reference one job in a sentence of the motion prompt ("reference
  1 is the thermos's shape and finish only"). Hero first, then a style plate.
- When the user changes the hero after generation, every generated scene is
  stale and the change is a paid re-roll. Say that before doing it.

### Arc and coverage

- The opening earns attention the way the type needs: a hook for an ad or a
  social clip, the goal for a tutorial, the question for a documentary or an
  explainer. lavendly-hooks, when installed, chooses it and writes scenes 1 and 2. The ending delivers what the card promised: payoff, call to
  action, result, summary, final reveal or a chosen open ending. Between
  them each scene adds information, action or feeling; if none, it is cut.
- Coverage serves comprehension: an establishing shot when the place
  matters, an insert when a detail carries the step or the feature, a
  reaction when the feeling carries the beat. Never a shot added for length.
- Introduce before use: the product before its feature, the tool before the step, the person before their reaction.
- A camera move asked for in every shot (an orbit, a drone pass, a whip
  pan) goes on the one shot it serves, usually the hero or payoff shot. Say
  in half a sentence why the others differ (identical moves read as a loop,
  orbits drift the hero).
- Over 30 s: show the plan for the asked length and, in the same message,
  the cost and a 30 s version, and build the one the user picks.
- Over about six scenes, or at distinct chapters, group scenes with `create_sequence` (ids from the `create_workflow` reply or `list_sequences`).
  Past about 12 scenes it is required: one sequence per story beat, named for it ("Cold open", "The chase"), two or more scenes that sit
  next to each other in film order, every scene in exactly one (a single closing card may stay outside); the Studio shows one card per sequence.
- One primary action per clip. A clip that needs two actions is two clips.
- Change shot size between neighbours (detail, then wide, then medium); two
  equal sizes in a row read as a slideshow. Pick framing and angle from
  [references/camera-language.md](references/camera-language.md) for a
  reason you can state. Start from the situation recipe in
  [references/scene-recipes.md](references/scene-recipes.md).
- Shot lengths: 4, 6 or 8 s on Veo (the only lengths it makes); generate the
  next length up and trim when the cut wants 5 s.

### Two prompts per shot

- The still-frame prompt describes a stable frame: subject, placement, camera
  position, light source and direction, materials, background, room for a
  title. No action, no camera move. It becomes the scene's opening image, so
  it shows the start of the shot, never the payoff.
- The motion prompt describes change over time, because the clip animates
  its own opening image: the action with timing ("0 to 2 s", "2 to 5 s"),
  the one camera move, the end state, the sound inside the shot, and one lock
  sentence for what must not change ("the thermos, the bench and the window
  light stay exactly as in the opening frame"). The exact count of every
  person and hero object ("exactly one thermos, nobody else in frame"). Light
  repeated only when it changes during the shot. The model's own prompt
  dialect (Veo, Seedance, Kling, Hailuo and the rest) is in lavendly-models.
- Concrete words only. The banned list and the replacements are in
  [references/prompt-anchors.md](references/prompt-anchors.md). Constraints
  stated positively ("locked-off camera", "clean frame with no on-screen
  graphics").

### Light

- One motivated source per scene, written once as a light line (source,
  direction, softness, colour: "warm window light from camera left, soft,
  late afternoon") and pasted word for word into every still-frame prompt
  under that heading, like the hero block (window, lamp, sun, neon, the
  product's own glow). Keep its direction across the shots of one scene;
  recipes in [references/lighting-recipes.md](references/lighting-recipes.md).
- No grain, bloom, flare, haze or teal-and-orange grade unless the brief
  asks for that look.

### Continuity across scenes

- Same hero description, same light world, same place geometry unless the
  story moves, as strict as the continuity mode says. When a shot continues
  the previous one, chain it from the earlier shot's untrimmed last frame
  (`/api` before the returned path) and describe the exit motion at the start
  of the new prompt ([references/sequence-plan.md](references/sequence-plan.md)).
- The ledger records what each landed frame shows (state, position,
  facing, who is present), not what the prompt asked for. The next prompt
  starts from it.
- Inside one scene (same place, same stretch of time) the people present
  carry over. A newcomer gets an entrance or a reveal; someone who leaves
  gets an exit on screen or an explanation. A new scene starts fresh.
  Models add and drop extras on their own: name who is in frame in every
  motion prompt of the scene.
- Two people talking keep their sides of the frame, eyelines meet, and the
  one speaking is the one in frame
  ([references/sequence-plan.md](references/sequence-plan.md) section 4).
- An episode of a series also follows the series bible: recurring cast,
  places, format and the story so far
  ([references/series-continuity.md](references/series-continuity.md)).
- After scene 1 lands, open its frame before paying for scene 2. If the hero
  drifted there, fix scene 1 first; every later scene inherits it.
- The physical checks (hands, contact, shadows, reflections, object state)
  and the slop list are in
  [references/visual-realism.md](references/visual-realism.md).

### Sound

- Decide the sound design before generation: native sound (the clip's own
  audio: footsteps, a switch, dialogue), narration, score, or a mix. Native
  dialogue is written into the motion prompt as quoted lines with the speaker
  and the delivery, and that clip's native audio stays `native`.
- Narration budget 2.3 words per second of the scene it covers; a line that
  does not fit is shortened, never left to run over the picture.
- One score for the film, one brief with an arc (opens on, builds through,
  lands on), `ducking: true` under voice, volume 0.3 to 0.4 under narration
  and up to 1 for a music edit. Rules in
  [references/editing-and-sound.md](references/editing-and-sound.md).

### The cut

- Hard cuts by default. A dip to black is `fade_out_ms` on the outgoing clip
  and `fade_in_ms` on the incoming one. A dissolve: `move_clip` the later
  clip to start before the earlier ends and set both fades to the overlap
  ([references/mcp-calls.md](references/mcp-calls.md)). Wipes are not rendered.
- Trim with `edit_clip` (`trim` in source ms); `split_clip` (`at_sec` from the clip's start) for two beats;
  `move_clip` orders: clips play back to back, so a pause is a held shot or a trim, never a gap.
- On-screen titles cannot be rendered from the MCP today. Carry the words in
  narration with captions, and leave room in the frame for a title the user
  can add in the app.

### Cost

- Announce before every paid call: what, model, credits, balance. Render is
  free. Generate scene by scene so a drifting hero is caught after one scene,
  not six.
- A re-roll is paid; at most one per scene, with the fix named. Over 30
  percent of the balance, ask first. When `sufficient` is false, stop.

## Findings and repair

Report each problem as a finding: where, the issue, why it matters for this
video, the fix, the fix type, and how sure you are. Rank by severity
(Critical, High, Medium, Low) and show Low only when nothing ranks above it.
Format and scale in
[references/quality-control.md](references/quality-control.md).

Repair with the smallest fix that works, in this order: an edit (trim,
split, reorder, speed), an audio change (volume, ducking, native mode,
timing), a transition (dip to black, a cut moved onto a motion), then a
targeted re-roll of one scene. When a re-roll is the fix:

1. Name the most damaging visible failure (identity, light, an action that
   never happened, an artefact, a broken hand-off from the previous shot).
2. Simplify: one action, one camera move, fewer objects, stillness where
   motion added nothing.
3. Strengthen the anchor: the hero description verbatim, the reference
   wired, the opening image chained from the previous shot when the action
   continues, the end state explicit.
4. Append the server's `reroll_hint` and regenerate that scene only.
5. Still failing: keep the better take, tell the user what is wrong and what
   it would cost to try a different direction. Never add a longer negative
   list; write a clearer positive instruction.

After any repair, check the scene again, both of its cuts, and the whole
video after the next render. Say a fix is done only after that check
passed; before it, say "applied, not yet checked".

## Compatibility

`attach_track` synthesizes the voiceover from `text` and the music from `mood` plus `duration`; try
that first. On `url required`, ask the user to generate the voice or music in the Lavendly app (Asset
Library), then find it with `list_assets` and attach its `url` and continue. Where `get_schema` shows no
frame option on `get_scene_frame`, it returns the mid frame: cut checks rest on mid frames (say the
confidence is lower) and a continuing shot is anchored by describing the earlier shot's end state. A
self-hosted server without `set_scene_plan` or `previous_node_id`: keep the plan in the chat, judge cuts
by the frames alone.

## When to stop

- `sufficient` is false, or the user declines the estimate.
- The brief wants more than 90 s: propose two films, do not stretch one.
- `needs_browser` from `get_generation_status`: say so and stop polling.
- `stalled` on two consecutive polls: report, re-check once, never start a
  second job for the same scene.
- The same failure twice on one scene: the direction must change before any
  further spend. Ask.
- Media pasted into the chat never reaches you: ask for an upload to the
  Asset Library, then `list_assets`; or a public URL, then `import_asset`.

## UX rules

1. Names and links in chat, never raw ids or JSON.
2. Show the direction and the shot list before creating anything; it is the
   cheap moment to redirect. Keep it to one screen: a line per scene, the
   hero description, the sound plan.
3. Explain an important choice in half a sentence ("close on the cap so
   the twist is the hook"), never a lecture.
4. Silent polling; one line per phase change; a frame link per scene.
5. The user's language in chat, English in prompts and tool arguments.
6. Never present a failing or drifting scene as done.
7. Never say a frame matches a reference or a photo you have not opened.
   Before the first frame lands, say what will be checked, not a match.
8. Models by their display name in chat ("Veo 3.1 Fast"), never the id.

## Quality gate before delivery

Each asset, each cut and the whole video pass against the intent card, and
no Critical or High finding is open unless the user accepted it knowingly
([references/quality-control.md](references/quality-control.md)).

## Reference docs

- [references/video-types.md](references/video-types.md): the intent card, continuity modes, priorities by type, choice or error.
- [references/sequence-plan.md](references/sequence-plan.md): headings, the shot rows, dependencies, the continuity ledger, two people talking, how the plan reaches the platform.
- [references/series-continuity.md](references/series-continuity.md): the series bible, recurring references, carrying state between episodes.
- [references/mcp-calls.md](references/mcp-calls.md): exact call shapes, the hero wiring, trims.
- [references/prompt-anchors.md](references/prompt-anchors.md): the two prompt structures, banned words, slop list, narration budget.
- [references/camera-language.md](references/camera-language.md): shot sizes, angles, composition, movement.
- [references/lighting-recipes.md](references/lighting-recipes.md): sources, quality, recipes by situation, materials.
- [references/scene-recipes.md](references/scene-recipes.md): product, food, car, interior, explainer, dialogue, suspense, travel, craft, before and after.
- [references/visual-realism.md](references/visual-realism.md): physical logic, motion, artefacts, repair.
- [references/editing-and-sound.md](references/editing-and-sound.md): arc, coverage, cuts, rhythm, sound layers, music direction.
- [references/quality-control.md](references/quality-control.md): asset, cut and whole-video checks, audio checks, severity, findings, repair order.
- [references/troubleshooting.md](references/troubleshooting.md): error strings and what to do.
