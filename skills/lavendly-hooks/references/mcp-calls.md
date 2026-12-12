# MCP calls: the hook

Exact shapes, checked against the live server on 2026-12-12 with a film
built and read back without generation. Example values are examples; the
user's film replaces them.

## 1. The plan

`plan_video` with the request as the person wrote it in `brief`. Read
type, format, platform and the beats from its answer for the
classification card, and pass its create_workflow_args on.

## 2. Earlier hooks in the project

`list_workflows`, then `get_workflow` on the last three films of the same
project. Scene 1's clip node keeps the hook in `data.purpose`
("hook: curiosity-gap + pattern-interrupt"). Pick a different technique
unless the series keeps one hook format on purpose.

## 3. `create_workflow`: scene 1 is the hook, scene 2 the bridge

```json
{
  "name": "Why ice cracks in your drink",
  "project_name": "Kitchen science",
  "aspect": "9:16",
  "production": { "brief": "<the request>", "purpose": "explainer", "audience": "curious adults", "platform": "tiktok", "target_duration": 20 },
  "shots": [
    {
      "name": "01 Hook",
      "prompt": "A single ice cube splits along a bright crack line as it settles into amber juice.",
      "duration": 4,
      "size": "macro",
      "angle": "eye level",
      "move": "locked-off",
      "opening": "Extreme close-up of one ice cube in amber juice, a white crack line already running through it, backlit by window light.",
      "light": "backlight from a window, amber glow through the juice",
      "place": "a glass on a kitchen table",
      "sound": "the sharp crack of the ice, then quiet fizz",
      "purpose": "hook: curiosity-gap + pattern-interrupt"
    },
    {
      "name": "02 The whole glass",
      "prompt": "A second ice cube drops into the glass and cracks while the first settles below it.",
      "duration": 4,
      "size": "close",
      "move": "slow push in",
      "light": "backlight from a window, amber glow through the juice",
      "purpose": "bridge: the second crack the hook promised to explain"
    }
  ],
  "idempotency_key": "wf-ice-crack-2026-12-12"
}
```

Read back on the live server: scene 1's image prompt is built from
`opening`, `place`, `size`, `angle` and `light`; its clip prompt carries
the opening frame, the action, the camera, the light and `sound`, and the
clip node keeps `purpose`. Scene names show in film order on the canvas
and the timeline.

- Start every shot's `prompt` with the subject and its action. A prompt
  that starts with the camera ("The camera holds as a second cube drops")
  lost its action on the live server: the clip prompt kept only the size
  and the move, and `shot_warnings` stayed empty. The camera goes in
  `move`.
- Name the light in the bridge shot as in the hook; the reply's `lint`
  flags a bridge without it (`no_light_named`).
- A mid-video hook is an ordinary shot later in `shots` whose first
  second is the change and whose `purpose` records it, for example
  `{ "name": "05 The logbook", "prompt": "A pen stops mid-line in an open logbook; the lamp flickers above it.", "size": "extreme close", "move": "locked off", "light": "lamplight, cold blue window behind", "purpose": "rehook: cliffhanger, paid off in 08" }`.
- A spoken line on camera: `"dialogue": { "speaker": "the baker", "delivery": "dry, quick", "text": "This loaf is lying to you." }` on a shot whose model makes sound.

## 4. The spoken hook: `attach_track`

```json
{
  "workflow_id": "<id>",
  "clip_id": "<scene 1 clip id from get_workflow>",
  "kind": "voiceover",
  "scope": "film",
  "text": "Your ice is not cracking from the cold. It is cracking from the warm.",
  "subtitleStyle": "tiktok",
  "idempotency_key": "vo-<workflow id>"
}
```

The hook is the first sentence of the narration, so it starts at 0.0 s
and the first caption chunk shows it. Confirm with `get_workflow_audio`
that the track reaches every clip. Music: kind music, `mood` and
`duration`, `ducking` true; to hold silence before the bed, move its
`startTime` with `update_track` (seconds on the film's clock).

## 5. The opening sound: `set_clip_native_audio`

```json
{ "workflow_id": "<id>", "clip_id": "<scene 1 clip id>", "native_audio": { "mode": "mix", "volume": 0.4 } }
```

`native` when the clip's own sound is the hook (a spoken line, the
joke's sound), `mix` 0.2 to 0.4 under a voiceover, `off` for a silent
first image.

## 6. The editing hook: `edit_clip`, `split_clip`

```json
{ "workflow_id": "<id>", "node_id": "<scene 1 clip id>", "edits": { "trim": { "start_ms": 400, "end_ms": 3600 } } }
```

`start_ms` 300 to 600 cuts the model's warm-up so frame 0 is already
moving; `end_ms` sets the cut into scene 2. `speed` ramps a moment;
`reverse` plays a before and after backwards; `split_clip` at `at_sec`
turns one take into a jump cut. Check frame 0 with `get_scene_frame`
after the trim.
