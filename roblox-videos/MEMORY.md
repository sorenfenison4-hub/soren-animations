# Roblox animation memory

Everything learned about the Roblox story videos so far. Read this first in any session that makes one.
These are NOT Soren Animations Shorts: none of the CLAUDE.md Shorts rules apply. Follow the
`roblox-story-kit` skill (`.claude/skills/roblox-story-kit/SKILL.md` + `engine/PLAYBOOK.md`) and this file.

## House sound (the user, 2026-12-15 - every Roblox video)
- **Voice:** ElevenLabs "Adam - Dominant, Firm", voice_id `pNInz6obpgDQGcFmaJgB` (the premade Adam), model
  `eleven_v4`, SPED UP AND PITCHED UP: `tools/voice_run.py --speed 1.25 --pitch 1.12` (pitch 1.12 = about two
  semitones higher; 1.08 is subtler, 1.18 squeakier). Kit default in `engine/tools/kit.py`, PLAYBOOK §8 and the
  workspace config. (There is also a "professional" copy of Adam, `eGSd0uV8dNQnZuEEX9lu`, a bit deeper.)
  Samples: `roblox-videos/samples/adam_raw.mp3` and `adam_fast_pitch1.08/1.12/1.18.mp3` (62 credits).
  Earlier voices: James `c1rY2UegY9FCAFayo2PO` (yawn_sleep); Chase was tried briefly and replaced.
- **Music:** "Fallen Down" by Toby Fox on every video. It is NOT in the repo, and it can't be downloaded here
  (YouTube's sign-in check). The user supplies the file: put it in the workspace `music/` with "fallen" in the
  name (e.g. `fallen_down.mp3`); `finish.py` picks it first, speeds it up 1.5x at the same pitch, ~13 dB under
  the voice and ducked. It's a copyrighted track, so YouTube may put a Content ID claim on the video.

## Reference Short studied (2026-12-15, vidIQ, 20 credits)
"In This Town, You Forget Everything When You Turn 12 | Roblox Story" (channel "In This Town", posted
2026-12-08): 50 s, 873K views, 11.3K likes, 284 comments, 35.6x its channel's median.
- Hook: the rule line at 0:00 ("In this town, you forget everything the night you turn 12."), the next line
  makes it personal ("I turned 12 at midnight..."), centred title text at the start, clock-tick sound.
- Structure: rule -> example (best friend forgot him and owes $5) -> his plan (dog's name written on his arm)
  -> the threat (lantern men take anyone who still remembers) -> moment of truth (the midnight bell) ->
  confrontation (a lantern man asks the dog's name, he pretends) -> close call -> twist (grandma pulls his
  sleeve down: "You blink too much. I've been pretending for 60 years. I'll teach you.").
- Tone: mysterious / emotional with a warm twist, less slapstick than ours.
- Captions: 1-4 words at a time, white bold with a black outline, the spoken word in yellow, lower third.
  (Our kit shows one uppercase word at a time; a yellow active word is worth trying next time.)
- Narrator young, fast, crisp, compressed; music ~20-25 % under the voice, slightly sped up.

## Made so far
### yawn_sleep (2026-12-14) - `roblox-videos/yawn_sleep/`
"In this town, if you see someone yawn, you fall asleep on the spot." 57.0 s, 245 words, 258 wpm after
processing (68 words by 15 s), 61 shots, 1717 frames at 30 fps, 1080x1920. Files: `yawn_sleep.mp4`
(captions), `yawn_sleep_nocaptions.mp4`, `script.txt`, `description.txt`. Working files in the skill:
`engine/videos/yawn_sleep/` (shots.py, words.json, sentences.json, cues.json, voice.wav).
- Formula: rule + result at once (whole town asleep at the mayor's speech) -> rule -> 3 society examples
  (no boring lessons, pilots drink ten coffees, grandma banned from golf) -> "But" pivot (up until 4 a.m.)
  -> chain reaction ladder (mayor, front row, street, dog, pigeon, best friend Leo) -> robber -> "Then I
  noticed something" (the rule as a weapon) -> payoff -> button (the mayor yawns again).
- Voice: James, ~660 ElevenLabs credits (657 actual) for 245 words; `voice_run.py --speed 1.15`,
  `tighten.py --max-gap 0.45`, `retempo.py --wpm 258`.
- Built: town set with stage, podium, mic and banner; bank with opening doors; house; instanced crowd rows
  (ROWS = -28..-43); `fall()` / `lie()` (rotation x -95 -> -89), `zzz()` text Z's, `yawn()`; robber in
  stripes with a money bag; cop; medal. New textures (`engine/tools/make_textures_yawn.py`, copied to
  `engine/assets/tex/`): banner_speech, bank_sign, no_golf, tv_golf, clock_400, game_screen, dollar,
  chalk_boring. New sound: `engine/sfx/snore.wav` (synthesized; pack.json gain -3).
- Fixes the preview needed: cameras inside the crowd / podium, hats over the mayor's face, dim blue light
  (`W.sun(3.5)` in the town set); missing imports `from rbx.sets import wood, planks`, `from rbx.story import _live`.
- The user said "that was great".

### hiccup_shrink (2026-12-15) - `roblox-videos/hiccup_shrink/`
"In this town, every time you hiccup, you shrink to half your size." ~55.9 s, 238 words, 258 wpm after
processing (69 words by 15 s), 48 shots, 1080x1920. The first video with the house voice (Adam sped up 1.25x and
pitched up 1.12x, 596 credits for 1194 characters, raw take 87 s -> 55.3 s). No music file was supplied.
- Formula: rule + result (Eddie pops to half size on picture day) -> 3 society examples (a chained NO SODA vending
  machine, lunch one crumb at a time, grandpa in a dollhouse since his wedding) -> "But" pivot (Leo's old soda dare)
  -> ladder (chair, backpack, cat, mouse, pencil) -> the cure (a big scare pops you back) -> chase under the desks,
  dead end -> "Then I noticed something" (jump into the cat's mouth for the biggest scare) -> pops back with the
  cat on his head -> photo -> button (Leo drinks the soda: Hic!).
- Built: `hic()` (body jolt + scale pop with overshoot + poof + HIC! sticker), `grow()`, picture-day room
  (`photo_room`: backdrop, PICTURE DAY banner, tripod camera with `flash()`, seated class), `school_cat` (W2.cat in
  grey + an opening mouth with fangs, `cat_mouth`, `cat_head`), garage set, living room with a dollhouse, a chained
  vending machine, soda can. Textures: `tools/make_textures_hiccup.py`.
- Lessons: whisper misses short shouted words ("Hic!", "Pop!", "Click!") and spreads them wrongly, and the LAST word can
  come out zero-length at the very end (V.end then cuts it off). Check `words.json` against the voice envelope and fix
  start/end by hand before building shots. Root scale on a Char shrinks everything (feet stay on the floor); tiny
  characters need cameras 0.6-1 unit away, at floor height, lens 22-28. The tripod and the photographer blocked the
  lens in several shots: `tripod=False` for close shots.

## Making one in this cloud container (no GPU) - what works
- Blender 5.2.5: download to `/root/blender/` (command in SKILL.md "Cloud session"), path in the workspace
  `config.json`; `apt-get install -y libegl1 libegl-mesa0 libgles2` or EEVEE can't start.
- Workspace `/root/RobloxStories` (made by `setup.py`, pointer in `~/.roblox-story-kit.json`, python
  `/root/RobloxStories/.venv/bin/python`). The container is wiped between sessions: re-run setup.
- Render times: full quality ~110 s/frame (too slow); `RS_PCT=67 ... final all 2` ~5 s/frame (crowd shots
  slower) -> ~2.5 h for a 57 s video; `finish.py` denoises and upscales 720p frames to 1080x1920.
- Start long renders detached (`setsid nohup ... & disown`); the container restarted twice mid-render and
  killed waiters. Frames survive: resume by shot range (`final 37-61`).
- yt-dlp hits YouTube's sign-in check (music download, reference videos): don't bypass it; study references
  with vidIQ (metadata 5, transcript 5, watch 10 credits).
- Local Blender over Remote Control didn't connect (no shared folders were listed); the cloud path works.

## Rules from the user
- Roblox videos are separate from Soren Animations (2026-12-14); keep them out of PLAN.md and the results log.
- Openings start with "In this town, ..." (2026-12-14).
- Give the credit cost before starting a video when asked; one video only when asked ("don't make another").
- Stories must be original: learn the pattern from references, never copy their plot, Roblox logos/UI or sounds.
