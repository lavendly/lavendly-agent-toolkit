# Changelog

All notable changes to this repository are recorded here. The format follows
Keep a Changelog; versions follow Semantic Versioning. One repo-wide version
covers every skill and manifest (see `VERSION`).

## Unreleased

Added:

- Agent benchmark (`evals/bench/`, `npm run bench`, CI job `bench.yml`):
  ten briefs run through a real agent with the skills and the hosted MCP,
  limited to tools that spend no credits. Records tokens, tool calls, skill
  reads, turns, time and cost, checks the film each agent built, deletes it,
  and fails on a regression against `evals/bench/baseline.json`.
- `lavendly-hooks`, the Video Hook Architect: classifies any video
  (category, goal, audience, platform, tone, format, length, message,
  payoff), picks one or two of 37 hook techniques in six families from a
  selection matrix, weighs three distinct directions, and writes the
  winner into scene 1 and the bridge into scene 2 as real shot fields
  (`opening`, size, move, light, sound, a "hook:" purpose line), the
  spoken line from 0.0 s, the caption, the opening sound and the warm-up
  trim. Quality gate before spend, variety across a project's films, quiet
  openings for cinematic work, no invented numbers or urgency. Call shapes
  read back from the live server. lavendly-social and lavendly-director
  point to it. Eval scenarios 64 to 72.
  Films over 30 s may get sparing mid-video re-hooks (`purpose` "rehook:
  <ids>", one a minute at most, three per film), each an entertaining
  story moment, never a trick on top; eval scenario 73.
- `lavendly-director`, `lavendly-cost-aware` and `lavendly-models` follow
  the plan-first tools (lavendly/lavendlyai#921): `plan_video` before
  anything is made (it answers ask, confirm or go and hands back the
  arguments for `create_workflow`), `list_models` for what each model is
  for, the `approval_required` refusal on a spend that needs a yes, and
  `delivery.ready` on the film's `quality_check` before a film is presented
  as finished. The plan also says where the video is filed (it asks when the
  person has projects to choose from), and hands over a real title, numbered
  scene names and sequences for a long film.
- `lavendly-ads` gains the animal skit recipe: a funny pet video where
  animals act like people without words, a bad habit is caught with a
  whistle and a pointed paw, and the real product, in the same room in
  every scene, is the fix. Cast and set bible, one hero from a reference
  crop, no product during the bad habit, clean product use, gestures that
  aim at their target, muffled to full score with one animal sound, frames
  reviewed before any clip is paid for. Eval scenario 63.
- `lavendly-motion-design` product launch recipe gains section 14, notes
  from a finished launch film: script rules (the viewer's pain first, setup
  in the buyer's words, never an unsure product, every product line named,
  numbers exactly as stated), picture rules (sharp captures, real logos,
  numbers counting in motion, constant movement, no planes crossing), sound
  rules (one designed sound per visual event, score about 10 dB under the
  voice) and one timing table for cuts, captions and sounds.
- `lavendly-motion-design` gains the exploded view recipe: an object with
  a mechanism (a watch, a camera, headphones) shown whole, working,
  coming apart in five to seven counted layers on one axis, held while
  the camera turns, and snapping back as the reversed explode clip so the
  film loops; true mechanism motion, part names spoken and captioned
  rather than drawn, the mechanism as the score, honest limits (no live
  anatomy, no readouts). Eval scenario 62.
- `lavendly-motion-design` gains the product launch recipe: launch films of
  15, 30, 60 and 90 s in 9:16, 1:1 and 16:9, planned from a product brief
  (what it is, who for, the problem, the difference, what to feel,
  remember and do); eight narratives, eight visual directions, nine
  product categories, shot lists written in bars, motion graphics planned
  honestly (captions from the voiceover, imported screen recordings, end
  cards), sound identity, a quality checklist. Eval scenario 61.
- `lavendly-ads` gains the ad remake recipe: an ad that already works
  rebuilt around the user's product, from a shot log of the original (its
  beats at their seconds, sizes, moves, the proof beat, the ending's hold)
  to a swap plan that changes one field per variant (product, cast,
  language, ratio, style); someone else's ad gives only its structure,
  never its product, logo, music, script or people. Eval scenario 59.
- `lavendly-cinematic` gains the micro drama recipe: vertical serial
  episodes of 60 to 90 s with a cold open that answers the last
  cliffhanger, one turn, and a cliffhanger held on a face; a twelve-slot
  skeleton, stacked staging for two people in 9:16, the listener's shot
  after every line, dialogue limits, models with credits, prompt pairs.
  The series skill's micro-drama section now points to it. Eval scenario 60.
- `lavendly-explainer` paper explainer recipe gains its finished showcase
  film, the drone that beat champion pilots (Nature, 2023): the eight shots
  as made, the script, and three failure modes found making it (a hand
  with a marker when a line "draws itself", a page that curls or shows a
  desk, captions that skip a spoken word) with their fixes.
- `lavendly-explainer` gains the paper explainer recipe: one research
  paper in under a minute as technical illustration (ink line art with
  hatched shading on cream paper, one accent colour, at most three one-word
  labels per still checked in the frame), nine beats from the question to
  the limits and the publication status, every claim tagged with its origin
  (simulation, real trials, the authors), numbers and names in the
  narration, the captions and two cards drawn in post, one clip per shot
  with a locked-off camera and one moving element. Eval scenario 58.
- `lavendly-cinematic` gains the global escalation montage recipe: one
  event and the world reacting to it in five stages (the trigger, media
  frenzy, public debate, mass reaction, global escalation), one clip per
  shot and one sequence per stage, cuts on the beat grid of one score with
  stage changes on phrase lines, every chyron and card drawn in post, one
  voiceover track for every spoken line with the music ducked, one place per
  thread with fixed references, invented networks and names only. Eval
  scenario 57.
- Eleven skills, from a three-part research round (the published video
  skills, Lavendly's platform read from code, and genre craft with each
  model's own prompting guidance):
  - craft: `lavendly-models` (model choice, each family's prompt dialect,
    exact lengths, aspects, reference caps, sound, credits) and
    `lavendly-characters` (identity across shots and videos: sheets,
    reference roles, exact counts, chaining limits, voice, acting);
  - genres: `lavendly-ads`, `lavendly-cinematic`, `lavendly-music-video`,
    `lavendly-animation`, `lavendly-motion-design`, `lavendly-explainer`,
    `lavendly-social`, `lavendly-places`, `lavendly-series`, each with one
    recipe per sub-genre (structures for 6 to 60 s, shot lists, camera,
    light and sound, model picks with credits, prompt pairs, failure modes,
    policy guards).
- Eval scenarios 24 to 56 for the new skills.
- `list_assets` (lavendly/lavendlyai#743): every skill that takes the user's
  own media finds it in the Asset Library first and uses the returned url;
  `import_asset` is for public URLs only.

Changed:

- Examples are examples. One kids' series cast (a fox cub and his forest)
  and a handful of names (a woman with a brass lamp, a lighthouse keeper and
  others) had spread across several skills as if they were the default
  subject. Each skill now states the rule first and labels its examples, and
  each example cast lives in one skill only, varied across genre, age,
  culture and setting. Files that need one running example introduce it as a
  worked example the user's own film replaces. `CLAUDE.md` gains the rule and
  `scripts/validate.mjs` fails when one example name appears in two skill
  folders (with an allowlist for model, voice, platform and calendar names).
  Eval scenarios and the cookbook follow.
- Every `SKILL.md` carries one line saying its names, products, places and
  stories are examples the user's brief replaces, so an agent that loads a
  single skill reads the rule too. `templates/SKILL.md` is the skeleton a
  new skill starts from; the validator checks the shared sections (Before
  anything else, When to stop, UX rules, Reference docs) and the examples
  line. `lavendly-cost-aware` renames its pre-flight heading to match.
- Routines: a schedule the user set up with a channel and a credit cap is
  the user's yes to posting. `lavendly-series` (Routines rules, production
  section 6), `lavendly-publish` and `lavendly-cost-aware` now post the
  reviewed film to that channel without asking; ad hoc runs still render,
  report and wait. README gains a Routines section with a schedule prompt.
- Every skill corrected against the platform as it runs: a score or
  narration covers the film only when wired to every clip; levels set at
  attach time, `update_track` volume as a percent; chained frame urls
  prefixed with `/api`; real voice names; `split_clip`
  relative to the clip; clips play back to back; references never on Veo
  3.1 Lite; import and listing limits; the idempotency window is 24 hours.
- `lavendly-director`: motion prompts describe the change plus a lock
  sentence and exact counts; each reference gets one job; routes to the
  genre skills.

- Antigravity: skills through `npx skills add ... --agent antigravity` or
  `install --host antigravity`, and its MCP config line. The installer
  takes `--host claude|codex|cursor|gemini|antigravity|antigravity-cli|amp`, writes to that
  agent's skills folder and prints its MCP setup line.
- `.github/workflows/publish.yml`: publishes `@lavendly/agent-toolkit` to
  npm on a `v<VERSION>` release with the `NPM_API_KEY` secret; a manual run
  is a dry run unless told otherwise.
- Skills moved to `skills/lavendly-<name>/`, the default location of the
  Agent Plugins standard, Cursor, Gemini CLI, Codex and Claude Code.
- A portable Agent Plugins manifest (`plugin.json`) and a Gemini CLI
  extension (`gemini-extension.json`). INSTALL.md covers Claude Code, Codex,
  Gemini CLI, Cursor, Agent Plugins hosts, and Amp, VS Code, Windsurf and
  OpenCode (skills plus one MCP line each).
- The repository is a plugin for Claude Code, Cursor and Codex: installing it
  connects the Lavendly MCP (`.mcp.json`, and `mcp.json` for Cursor; sign in
  on first use, no key to paste) and loads the six skills. A Codex repo
  marketplace (`.agents/plugins/marketplace.json`).
- Renamed to the Lavendly Agent Toolkit: repository
  `lavendly/lavendly-agent-toolkit`, npm package `@lavendly/agent-toolkit`
  (the old `@lavendly/skills` name on npm is the app repo's earlier
  three-skill package).

Fixed:

- `.claude-plugin/marketplace.json` listed skills in a shape Claude Code
  rejects (`plugins.0.skills: Invalid input`); the plugin manifests now load
  the skill folders from the root. Skills are invoked as
  `/lavendly:lavendly-<name>`.
- The Cursor and Codex manifests described five skills; they now list six.
- Four platform features are live and the skills use them: the cut check
  (`quality_check` with `previous_node_id`, `same_scene`, `present`; findings
  with why and fix) in the director's and review's level B checks; the
  stored scene plan (`set_scene_plan` after `create_workflow`,
  `get_scene_plan` in a later session) in the director and series
  sequences; measured loudness (every export normalized to -14 LUFS, true
  peak -1.5 dBTP, reported by `get_render` and the film's `quality_check`);
  rendered dissolves (every clip placed with `move_clip`, the later one
  overlapping the earlier, matching fades with `edit_clip`). Statements that
  dissolves are not rendered or loudness is not measured are removed; wipes
  are still not rendered.
- `attach_track` `scope` film is live and is the default for a film-wide
  score or narration: attach with `"scope": "film"`, confirm with
  `get_workflow_audio`, and add `update_workflow` edges only for a clip the
  attach missed (an older server, a clip split later).
- One-scene films: a single clip goes through the full stitch when it has a
  captioned voiceover (word timings and a `subtitleStyle` other than off) or
  any picture edit other than volume and mute, so captions burn and trims,
  fades, crop, speed and colour apply. A single clip with neither ships as
  the raw clip. The storyteller's one-shot narrated short burns captions
  again.

- `lavendly-director`: the intent card and continuity modes (strict,
  flexible, discontinuous) with priorities by video type, so ads, demos,
  tutorials, explainers, documentaries, music videos, social clips and
  animation are judged on their own terms (`references/video-types.md`).
  The sequence plan with what each shot takes from the previous one and
  hands to the next, dependencies, and the continuity ledger updated from
  landed frames (`references/sequence-plan.md`).
- `lavendly-review`: cut checks from the boundary frames of neighbouring
  scenes, audio setup checks from the audio summary, whole-video checks
  after render, all conditioned on the intent (`references/sequence-checks.md`).
- Findings with severity (Critical, High, Medium, Low), why it matters,
  fix type and confidence; repair smallest first (edit, audio, transition,
  then one re-roll); re-check the scene, its cuts and the whole video before
  calling anything fixed.
- Cast continuity: inside one scene (same place, same stretch of time) a
  person who appears is introduced and a person who leaves exits or is
  explained; a new scene starts fresh. In the plan, the ledger, the cut
  checks and the whole-video checks of both skills.
- Scene headings (place and time) in the plan: shots with one heading are
  one scene; a time jump in the same place gets its own heading.
- Two people talking: fixed sides of the frame, meeting eyelines, mirrored
  reverse shots, the speaker is the face in frame.
- `lavendly-director/references/series-continuity.md`: the series bible,
  recurring references reused across episodes, state carried between
  episodes, format beats, checks per episode.
- Fixes from a paper eval round (23 scenarios, 18 pass, 5 partial, 0 fail):
  director plans shots by length (4, 6, 8 s under headings) and offers a
  30 s version with the cost above 30 s; one locked light line per scene;
  a repeated camera move goes on the one shot it serves; the estimate line
  names opening image credits and says synthesis is charged when attached;
  `max_credits` defined per call; never claim a match with an unopened
  reference; model display names in chat; "Cinematic" removed from the
  style phrases. Review trims a same-size cut onto a line end or a motion
  before any re-roll, findings carry severity, and a re-render after a fix
  uses a new key. Storyteller checks a narrated clip with `expect_audio`
  false and waits at the frame before rendering. Cost-aware lists the
  current `create_workflow` schema and the synthesis charge. Series episodes
  find their project with `list_projects`.
- Rubric fixes: scenarios 3, 13 and 17 match the skills; the setup-only
  scenarios carry a user request.
- Nine eval scenarios (15 to 23): planted errors, deliberate choices that
  must not be flagged, an audio setup error, and an adversarial
  "regenerate everything".

Changed:

- `lavendly-director` quality control is organised in three levels (asset,
  cut, whole video) instead of by category; the hook and payoff rule now
  depends on the video type.
- `lavendly-review` no longer stops at per-scene checks and may apply free
  audio fixes with `update_track`.

## 0.2.0 (2026-10-14)

Added:

- `lavendly-director`: direct a 15 to 90 s film the way a director,
  cinematographer, lighting designer, sound designer and editor would. Hero
  lock (one reference wired into every scene, one description pasted into
  every prompt), arc and coverage, a still-frame prompt and a motion prompt
  per shot, light recipes by situation, scene recipes for fourteen kinds of
  film, the slop list designed out of prompts, three sound mixes, the cuts
  the render can make, scene-by-scene generation with a check before the next
  spend, repair in order. References: camera language, lighting, scene
  recipes, visual realism, editing and sound, quality control, exact MCP
  calls, troubleshooting.
- Validator allowlist: edit and generate fields the director uses.

Changed:

- `lavendly-storyteller` and `lavendly-multi-clip` hand off to
  `lavendly-director` when the look and the continuity matter more than speed.

## 0.1.0 (2026-09-26)

First public release.

Added:

- `lavendly-storyteller`: narrated short (5 to 12 s) from a one-line idea.
- `lavendly-multi-clip`: 2 to 6 shots with character and palette anchors, one score.
- `lavendly-cost-aware`: budget guardrails for attended and unattended runs.
- `lavendly-review`: the quality loop (quality check, one re-roll, contact sheet).
- `lavendly-publish`: channels, titles, captions, scheduling, confirmation wording.
- `references/` per skill: exact MCP call shapes, prompt anchors, troubleshooting.
- Plugin manifests for Claude Code, Cursor and Codex.
- `scripts/validate.mjs` and a GitHub Actions workflow that runs it.
- `bin/install.js`, the `npx -y @lavendly/skills install` entry point.
- `evals/scenarios.md` with 12 scenarios, five of them adversarial.
