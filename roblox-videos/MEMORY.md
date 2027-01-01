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
- **Music:** "Fallen Down" by Toby Fox on EVERY video (the user, 2026-12-15: "remember this because it's for every
  video"). The user uploaded their copy; it is kept in the repo at `roblox-videos/music/fallen_down.mp3` (150 s), and
  `setup.py` copies it into the workspace `music/` automatically. `finish.py` picks it first (name contains
  "fallen"), speeds it up 1.5x at the same pitch, ~13 dB under the voice and ducked. It's a copyrighted track, so YouTube may put a Content ID claim on the video.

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

### superpower (2026-12-15) - `roblox-videos/superpower/`
"In this town, everyone gets a superpower on their twelfth birthday. Mine was untying shoelaces." 52.9 s,
227 words, 258 wpm after processing (71 words by 15 s), 53 shots, 1584 frames at 30 fps, 1080x1920, with the
house music (Fallen Down, x1.5) for the first time. Files: `superpower.mp4`, `superpower_nocaptions.mp4`,
`script.txt`, `description.txt`. Working files: `engine/videos/superpower/`.
- Formula: result-first hook (the giant already falling behind Eddie) -> rule -> 3 society examples (mom flies
  to the grocery store, the mailman delivers before you order, grandma's laser eyes banned from bingo) -> the
  useless power reveal (Leo's laces) + laughter -> rival (Leo, super strength) -> giant ladder (flyers swatted,
  lasers bounce, the bus thrown back) -> "Then I noticed something" (the giant's laces) -> Timber into the
  fountain -> Leo admits it -> button: the whole town switches to velcro.
- Credits: voice ~618 (Adam, house settings), 5 new sounds ~42 (fwip, laser, splash, crash, swat; in
  `engine/sfx/` + pack.json). New textures: `engine/tools/make_textures_super.py` (bday banner, bingo sign,
  grocery sign, phone order, bingo card).
- Built: `shoes()` with torus bow loops and long animated lace strands (untie times per foot), velcro straps;
  `giant()` (Char at scale 6) with `stomp`/`topple`/`lying`; `sparkle`, world-space laser `beam`, bus held in
  the giant's hand placed from `shR.matrix_world`; birthday and climax crowds.
- Fixes the preview needed: missing `from rbx.story import _live`; fast flyers vanish in motion blur (shorter
  travel); cameras blocked by crowds (leave a gap in the ring toward the lens); the hook first showed the back
  of Eddie's head - turn him to the camera; sparkle light too bright (600*s, ring instead).
- Render: `RS_PCT=67 ... final all 2`, ~6 s/frame, ~2.5 h.

### highfive (2026-12-16) - `roblox-videos/highfive/`
- "In this town, when two people high-five, whoever raised their hand first steals the other one's superpower." Narrator's
  only power is raising his hand fast (class laughs); villain Slappy Sam steals the mayor's flying, the firefighter's ice
  breath and Leo's strength and lifts the school; "Up top, kid!" - his hand goes up first, he takes every power, gives them
  back one high-five at a time; loop-ish button: "Who wants extra homework?" - his hand goes up first.
- 189 words, Adam x1.25 / pitch 1.12, retempo 258 wpm -> 44.0 s, 41 shots, 64 cues. Voice 535 credits (one take).
- New: `sfx/smack.wav` (numpy, free) in pack.json; shots.py helpers high_five / power_orb / aura / ice_breath / mitts /
  school_lift (parents SCHOOL_EXT to an empty and lifts it) - reuse for any "touch to swap" story.
- Preview fixes: cameras inside the shopfront / board wall / kids (check yaw from the street side, pitch up over desks);
  the school fence hides the school lift (shoot from x -12); gloves over faces; a sed/replace IndentationError made a
  preview silently not render - check the log.
- Final: RS_PCT=67, 2 workers, ~2 h for 1,326 frames.

### breakfast (2026-12-17) - `roblox-videos/breakfast/`
- "In this town, your superpower is the last thing you ate." Hook: Gulping Greg already a pink balloon flying up. Examples:
  firefighters eat ice cubes (frost breath), dad's chili sets the kitchen on fire, grandma's rocket popsicle puts her on the
  roof. Narrator ate toast: he pops straight up every five seconds (laughed at). Greg eats a chili (fire breath), a brick (stone
  fists), a rocket popsicle (flies), smashes the bakery, lands in front of him: "What did you eat, kid?" - Boing - Greg laughs
  with his mouth open - "Then I noticed something": gum in my pocket - Gulp, Pop, he floats past the clouds into space.
  Button: "Somewhere up there, Greg is still chewing."
- 192 words, Adam x1.25 / pitch 1.12, retempo 258 wpm -> 44.7 s (71 words by 15 s), 47 shots. Voice 514 credits (one take).
- New: kitchen set, food props (`item()`: chili, brick, rocket popsicle, gum, toast, ice bowl), `bite()`, `breath_fire`,
  `stone_fists`, `rocket_feet`, `balloon()` (pink sphere on the hip that inflates; keep its top below the chin, arms out),
  `-Y`-facing `shop()` fronts at y -20 (bakery, fire station, grandma's house) so street cameras at y -45 see them with the
  school behind. Sounds synthesized free with numpy (`engine/tools/sfx_breakfast.py`): chomp, gulp, flame, inflate.
  Textures `engine/tools/make_textures_breakfast.py` (bakery sign, fire station sign).
- Preview fixes: `sets.checker_mat` takes hex strings, not hexc tuples (kitchen shots failed); balloon covered Greg's face;
  panic arms over the face - wiggle arms out instead; ice-breath cone pointed at the lens hid the fireman (shoot from the side);
  over-the-shoulder POV camera inside the big guy's head; clouds in front of the subject.
- Final: 1347 frames at RS_PCT=67 / 2 samples, two workers (shots 1-24, 25-47) ~6.5 s a frame each, about 75 min;
  finish.py 44.8 s, 64 cues. QA sheet of the encode clean. Not heard (watch with sound).

### breath (2026-12-17) - `roblox-videos/breath/`
- "In this town, you only have a superpower while you're holding your breath." Built to go viral: frame 0 = Eddie flying at the
  lens with puffed cheeks (big, crash zoom), the danger in line 2 ("forty feet up, out of air!") that is only paid off at the end
  (the same high wide comes back as a callback), numbers as pictures (stopwatches 0:03 / 10:00 / 60:00), a villain (Bubble Brad,
  champion diver, swim cap + goggles + medal), a silly win (a pigeon feather -> sneeze -> he deflates like a let-go balloon into the
  fountain) and a button (Grandma catches him - "She hadn't breathed since lunch").
- 193 words, Adam x1.25 / pitch 1.12, retempo 258 wpm -> 44.9 s (71 words by 15 s), 45 shots, 63 cues. Voice 524 credits (one take).
- New: `cheeks()` / `cheeks_off()` / `gasp()` (puffed-cheek spheres on the head, reddened skin), `water_jet`, `air_jet`, `spiral`
  (deflating-balloon flight), `stopwatch` (textures watch_3s/10m/60m), `pizza_box`, `feather`, `swimcap`, `medal`, `puff_people`.
  Sounds synthesized free (`engine/tools/sfx_breath.py`): deflate, spray. Textures `engine/tools/make_textures_breath.py`.
- Preview fixes: cheeks first too big and pale (radius 0.25, 38 % red); fireman shot from behind (orbit yaw = his facing + 35);
  class camera inside the back wall (distance 11 -> 7.6); crowds between lens and subject (ring angles 20-160 = behind him);
  Eddie lying in Grandma's arms hid her face (lower him to z 1.5); hook too small (start Eddie 6 units from the lens).
- Final: RS_PCT=67 / 2 samples, two workers (shots 1-23 and 24-45) side by side, ~7.5 s a frame each, 1,354 frames in ~90 min;
  finish.py mix peak -1.2 dBFS. QA sheet of the encode clean (`roblox-videos/breath/qa.jpg`). Output 44.97 s.

### lie_hair (2026-12-20) - `roblox-videos/lie_hair/`
- "In this town, every time you tell a lie, your hair grows a foot." Hook: Eddie (big, low angle) with his hair wrapped three
  times around the school and Fred tied to the flagpole (the end state, paid off by the callback). Examples: barbers are the
  richest people in town, "my dog ate my homework" kid's afro jams in the school door, Grandma "twenty-nine" with a braid longer
  than the bus. Eddie's one lie (Leo's drawing - "Yes." Fwoomp, class laughs) -> Fibbing Fred robs the bank, lies, swings his hair
  like a rope (cops tied, bus lassoed) -> "Lies make hair. And hair makes rope." -> Eddie lies on purpose (broccoli, homework,
  "Leo is taller than me!" "Hey!") -> throws his hair around the school, ties Fred to the flagpole -> button: Mom "Did you clean
  your room?" "Yes." Fwoomp.
- 185 words, Adam x1.25 / pitch 1.12, retempo 258 wpm -> 43.1 s (69 words by 15 s), 45 shots, 38 cues. Voice 493 credits (one take).
- New: `rope()` (NURBS tube through points, bevel_factor_end keys grow it along its length - lassos, coils, braids, the hair
  around the school), `helix()`, `ring()`, `mane()` (hair box hanging from the back of the head, scale-z keys with overshoot),
  `pile()` (hair heap at the feet), `afro()`, `fwoomp()` burst, `big_rope()` (Eddie -> 3 loops round the school -> flagpole coil),
  `flagpole()`, `barber_shop()`, `money_rain()`, `broccoli()`, `messy_room()`. Sound `sfx/fwoomp.wav` synthesized free
  (`engine/tools/sfx_lie.py`); textures `engine/tools/make_textures_lie.py` (barber sign, Leo's crayon drawing).
- Preview fixes: camera inside the bank (bank body is y -69.5..-60.5; keep cameras at y > -59); a bus between the lens and the
  braid; the crowd ring between lens and Eddie (angles 20-160 = behind him); hair pile scale 3 swallowed the lens (1.5-1.6 near the
  camera); coils over faces (keep coil tops under the chin); a bag held up over the face; `facing()` rot 90 = faces +X.
- Final: RS_PCT=67 / 2 samples, two workers (1-23, 24-45) + a helper on 20-23 at the end, ~8 s a frame each, 1,298 frames in
  ~1 h 50 min. Killing a worker mid-shot lost one frame (616): check for gaps before finish.py. QA sheet clean. Not heard.

### sorry_shrink (2026-12-20) - `roblox-videos/sorry_shrink/`
- "In this town, every time you say sorry, you shrink to half your size." Hook = the last shot (loops): tiny Eddie beside a giant
  pigeon, Zip, he shrinks again. Examples: waiters spill soup on you and walk away, bumper cars are banned (sign slams down),
  Grandma said sorry once in 1970 and lives in a dollhouse. Eddie says sorry for everything (bumps Leo, steps on a cat: Zip, Zip,
  pigeon-sized, the hallway laughs) -> Stompy Stan (scale 1.6, never said sorry) kicks over the bus, steals the mayor's top hat,
  smashes the bakery, steps on Eddie: "Ow!" "Oh, sorry!" Zip -> "Then I noticed something": when you step on someone, you say
  sorry -> Eddie runs under his feet three times (Stan 0.8 -> 0.1) -> "Now Stan was smaller than me." -> callback: still smaller
  than a pigeon -> button: the pigeon stares, "Sorry." Zip.
- 183 words, Adam x1.25 / pitch 1.12, retempo 258 wpm -> 42.6 s (72 words by 15 s), 45 shots, 56 cues. Voice 486 credits (one take).
- New: `shrink()` (root-scale squash + overshoot, feet stay down) + `zip_fx()` (sparkles fly IN + closing ring), `squash()`
  (flattened under a foot), `stomp()` (puts a character's foot on a world point at t, any scale), `pigeon2()` (big pigeon with legs,
  orange eyes, head pivot; `bob_head`), `dollhouse()`, `bumper_car()`, `top_hat()`, `soup_bowl()`, `cafe()`, `hall_set()`.
  Sound `sfx/zip.wav` synthesized free (`engine/tools/sfx_sorry.py`); textures `engine/tools/make_textures_sorry.py` (banned
  bumper cars, 1970 calendar, soup cafe sign).
- Preview fixes: classroom cameras inside seated kids (desks fill the room) -> moved shots 12-19 to `W.hallway_day()` with standing
  kids; a character between lens and face (separate the pair, front camera); `rot = facing(a, b) + 40` turned a man away from the
  lens (use -40); dollhouse roof made a V (rot sign); a lifted boot in front of the lens; missing import `set_obj_visible`
  (from rbx.sets). Tiny characters need the camera 2-4 units away at their head height (z 0.5-1.0).
- Setup this time: `apt-get update` was needed before libegl1; whisper model download hit HuggingFace 429 rate limits (retried
  every ~2 min until it went through).
- Final: RS_PCT=67 / 2 samples, two workers (1-23, 24-45), ~10 s a frame each, 1,284 frames in ~1 h 50 min. QA sheet clean. Not heard.

### power_uni (2026-12-21) - `roblox-videos/power_uni/`
- The user asked for "a power university, everyone gets powers somehow, you get what seems a useless power but you save the
  school". "In this town, every kid goes to Power University, and everybody gets a superpower. Mine was tickling. And it just saved
  the whole school!" Hook: Iron Ivan (30-foot metal giant) laughing with the school held over his head. Examples = how powers come:
  Leo bitten by a glowing hamster (lifts a car), Mia hit by lightning at the bus (super speed), the lunch lady fell into the soup
  (rubber arms). Eddie: a glowing feather lands on his nose -> makes anything ticklish (tickles a desk), class laughs, "TICKLE BOY"
  on the board. Ivan: Clang (Leo's punch), Whoosh (Mia's circles), Snap (the arm coils burst), lifts the school -> "Then I noticed
  something": he never smiled, nobody ever tickled him -> Tickle, tickle -> Heh, Hehe, HA HA -> puts the school down, rolls on the
  ground -> button: Leo still calls me Tickle Boy - "Tickle, tickle" (Leo collapses laughing).
- 182 words, Adam x1.25 / pitch 1.12, retempo 258 wpm -> 42.3 s (68 words by 15 s), 46 shots, 58 cues. Voice 503 credits (one take).
- New: `ivan()` (Char scale 6, metallic materials via `metalize()`, rivets, head bolt), `school_rig()` / `school_up(t, wob, Iv=)`
  (whole school + banner on one empty, set on the giant's hands), `fingers()` (wiggling finger stubs), `tickle_rays()` (stars
  streaming from both hands to a point), `glow_squiggles()`, `bolt_strike()` (zig-zag lightning + flash), `streaks()`, `hamster()`
  (glowing), `soup_pot()`, `splash()`, `coils()` (rubber-arm rings round a leg that burst), `stretch()` (arm pivots scaled along
  their length), `lunch_lady()` (hairnet, apron), `mia()`, cafeteria in `W.hallway_day()`. The school sign is swapped for
  `school_sign_pu.png` in `street()`. Sounds synthesized free (`engine/tools/sfx_power.py`): clang, bolt, snap, tickle, squeak.
  Textures `engine/tools/make_textures_power.py` (Power University banner + sign, Powers 101 and Tickle Boy chalkboards, cafeteria).
- Preview fixes: classroom cameras with yaw 180-200 sit inside the board wall (y 14) - shoot from the desk side (yaw 0) or keep the
  orbit target low in y; a car flipped over Leo's head hid his face (upright, higher); lunch lady seen from behind (face -Y, fall
  backward); the lying giant's head went out of frame (shift the root -X); hook first showed Eddie's back and a foreshortened giant -
  a front mid-height camera on the laughing face reads best; `run` is a Char method (`Mi.run(...)`), not a global.
- Final: RS_PCT=67 / 2 samples, two workers (1-23, 24-46) + a helper on 23, ~9-10 s a frame each, 1,277 frames in ~1 h 50 min.
  QA sheet of the encode clean. Not heard.

### shadow (2026-12-22) - `roblox-videos/shadow/`
- "In this town, your shadow does whatever you secretly want to do. And mine just tackled a bank robber!" Examples: teacher loves
  Mondays (shadow asleep on the desk), dad's soup (shadow feeds the dog), grandma too old to dance (shadow dances). Eddie says he
  isn't scared, his shadow hides in a locker. Mister Smiles gives free ice cream while the bank, toy store and school get robbed ->
  "Then I noticed something": he has no shadow -> it is behind him with the money -> grows taller than the school -> Eddie
  freezes, his shadow doesn't -> Boom, money rain -> he secretly wanted to be brave -> button: it still dances with Grandma's.
- 211 words, Adam x1.25 / pitch 1.12, retempo 258 wpm -> 49.07 s, 47 shots. Voice 566 credits (one take).
- New in shots.py: `shadow_char()` (any Char as a living shadow, glowing eyes + grin), `shadow_mat(rim)`, `tether()` (dark streak from
  owner to shadow), `no_shadow(coll)`, `stand_up()` / `flat_on_ground()`, `giant()`, `impact()`, `boater()`, `cone()`, `cart()`,
  `teddy()`, `cake()`, `open_locker()`, `clear_desks()`. Signs: `engine/tools/make_textures_shadow.py`.
- Preview fixes: rim glow too strong made shadows teal / magenta (keep it thin); loot bags hid the giant's face; the bank faces +Y
  and needs the sun turned (48,0,205); framings too tight (visible width = 13.5 x distance / lens); key a flying character's position
  at t0 or it is missing from frame 0.
- Final: RS_PCT=67 / 2 samples, two workers, 1,474 frames in ~2.5 h; the container restarted near the end, frames survived and only
  the last 4 shots were redone.

### dragon_exam (2026-12-24) - `roblox-videos/dragon_exam/`
- The user asked for "next roblox power university video": the sequel to power_uni (same cast, same powers, Tickle Boy narrates).
  "In this town, if you fail the final exam at Power University, you lose your superpower forever. And I just made the dragon
  laugh!" Examples = people who failed: the janitor used to fly, now he just jumps; the gym teacher used to be invisible, now he
  hides behind a plant. Exam: take the golden diploma from a locked chest guarded by a dragon in one minute. Leo bounces off its belly
  (Boing), Mia runs into its tail (Smack), tickling makes it laugh fireballs (the bus, Eddie's hair). Ten seconds left -> "I can make
  anything ticklish. Anything." -> tickles the CHEST, it laughs open -> passed -> button: the dragon follows him, "Again! Again!"
- Sequel formula: reuse the cast + powers, new rule = something to lose, and win with an old line taken literally.
- 190 words, Adam x1.25 / pitch 1.12, retempo 258 wpm -> 44.2 s (70 words by 15 s), 49 shots, 100 cues. Voice 531 credits (one take).
- New in its shots.py: `Dragon` class (face, look, mouth, laugh, wag, flap, fire, mouth_at), `Chest` class (open, giggle, happy eyes),
  `fireball()`, `boom_fx()`, `smoke()`, `soot()`, `ed(..., bald=True)`, `diploma()`, `timer()`, `arc_eye()`, `janitor()`, `coach()`.
  Sounds synthesized free (`engine/tools/sfx_exam.py`): roar, creak. Textures `engine/tools/make_textures_exam.py`.
- Preview fixes: fire washes out to pink under AgX - dark base colour + low emission; check which way angry brows tilt; a raised arm
  hid the flying janitor's face (turn the head to the camera).
- Final: RS_PCT=67 / 2 samples, a queue of 4 parallel Blenders, longest shots first: 1,333 frames in ~1 h 25 min (04:50-06:13).
  QA sheet of the encode clean. Not heard.

### drawing (2026-12-24) - `roblox-videos/drawing/`
- "In this town, whatever you draw comes to life." Eddie draws a dog that comes out as a potato with five legs (Potato, who eats
  homework); Perfect Pete's giant robot throws away the town with its own paper taped to its head; the paper is homework -> Potato eats
  it. Button: "My dog ate it." / "She believed me." Standalone story, 44.9 s, 193 words, 53 shots.
- Win = two rules planted early (rip the paper = gone; he eats homework) that click together at the end. The hook shows the win.
- Voice: Adam, one take, 507 credits (account_get_usage is refused by the connector, so the balance is unknown).
- Drawn look: `crayon()` (wave-texture scribble) + `sketch()` (black inverted-hull outline) in `engine/videos/drawing/shots.py`; also
  `Potato`, `Robot`, `sheet`, `half_sheet`, `held`, `scraps`, `pizza`, `cannon`. Drawings: `engine/tools/make_textures_drawing.py`.
- `exposure.json` in the video folder = exposure per shot (outdoor 0.22, classroom -0.15): fixes hazy indoor shots.
- Preview fixes: hold a sheet at belly height (z ~0.4), not under the chin; joy / flex arms go wide (armL=(5, 130)), never up in front
  of the face; a camera looking straight down a tall thing needs `roll=180` in `cam.key` or the subject reads upside down.
- Final: RS_PCT=67 / 2 samples, 4 parallel Blenders, longest shots first: 1,354 frames in just under 2 h; `finish.py` ~5 min. QA sheet of the encode clean. Not heard.

### lava, headbump, redlight (2026-12-25, one session: "make 3 more roblox videos") - `roblox-videos/<name>/`
- lava: "In this town, if anybody says the floor is lava, it is." Lava Larry's metal boots walk through it; win = the floor just listens:
  "The floor is a trampoline!" Button: Grandma whispers "The floor is pudding." Splat. 44.4 s, 191 words, 45 shots.
- headbump: "if you bump heads with somebody, you swap bodies." Robber Rick steals the mayor's body; Eddie holds up a sandwich, a pigeon
  dives, Rick jumps, Eddie ducks: Bonk. The pigeon (Rick) goes to jail, the mayor sits on a statue and eats bread. 45.4 s, 195 words, 46 shots.
- redlight: "if you move on a red light, you turn to solid gold." Rollerskate Ray isn't moving, he's rolling -> banana peel. Button:
  gold Grandma winks. 45.4 s, 195 words, 51 shots.
- Voices: Adam, one take each, 514 + 497 + 512 = 1,523 credits. No new sounds or textures were made.
- NEW `engine/rbx/kitbag.py`: the helpers that were copied from video to video, in one place (`from rbx.kitbag import *`): ck, sparkle, dust,
  smoke, arc, pop, gone, bank, shop, kitchen, bus, robber, cop, people, pigeon2, granny / mom / dad3 / teach / mailman, street, big_ground,
  label3d, flail (panic with the arms out, so they don't cover the face). Start every new shots.py from it.
- Reusable per video: lava `lava()`, `tramp()`, `larry()`, `fridge()`, `mailbox()`, `floor_face()`; headbump `bump()` + `souls()` (body swap),
  `coo()` (person acts like a pigeon), `helm()`, `sandwich()`, `wings()`, `jail()`, `office()`, `fours()`, `buff()`, `babe()`; redlight `gold(ch, t)`
  (any character turns to gold), `still()` (stops breathing and blinking), `tlight()`, `ray()`, `skates()`, `banana()`, `peel()`, `park(night)`.
- `engine/tools/final_queue.sh <slug> 4`: the render queue (longest shots first, skips finished shots, safe to run again).
- Traps: `big_ground` is centred on the street, move it for indoor floors; cameras looking along -Y (the bank) could roll 90 degrees -
  fixed in `Cam.key`; 4 finals + 2 previews ran out of memory (15 GB) and killed renders - at most 1 extra Blender while finals run.
- Final: RS_PCT=67 / 2 samples, 4 parallel Blenders, about 1,340-1,370 frames and 1.5-2 h per video; `finish.py` 3-8 min. QA sheets of all three encodes clean. Not heard.

### hiccup (2026-12-30) - `roblox-videos/hiccup/`
- "In this town, every time you hiccup, time jumps back five seconds. And my grandma just beat a bank robber with her face!" Hiccup Hank
  (soda helmet) robs the bank and hiccups away from the cops, the lock, the net and "Boo!". Win = the rule's own limit: he only goes back
  five seconds, so Grandma (mud mask, no teeth) stands behind him for ten. Button: Eddie opens a soda, "Hic!" -> loops into shot 1, which
  is the rewind. 46.5 s, 200 words, 62 shots. Voice: Adam, one take, 530 credits.
- NEW rewind kit in `engine/videos/hiccup/shots.py`: build the scene forwards, then `rewind_all()` samples every animation curve and plays
  it backwards (`rewind_keep()` leaves some objects out); `hud()` = tape lines + a double arrow stuck to the camera; `hic()` / `hicshot()`.
- Also reusable: `hank()`, `spooky()` (Grandma in the mask), `dentures()`, `net()`, `ghost()`, `clock()`, `bingo_hall()`, `cake_scene()`, `horror()`
  (night + coloured light), `flash()` (lightning; keep q at 0.3-0.4 or the ground burns out).
- New sounds, synthesized, no credits: `hic`, `rewind` (`engine/tools/sfx_hiccup.py`); textures: `engine/tools/make_textures_hiccup.py`.
- Preview fixes: a helmet or visor must sit above the eyes; soda cans pointed at the lens read as circles, tilt them; number labels
  that pop one after another need the old one hidden first; keep a surprise face out of frame until its reveal shot.
- setup.py said "Blender 5.x" was missing although it was unpacked: put the binary's path in `config.json` as `"blender"`.
- Trap: `pop(o, t)` keys up to t + 0.16, so a `gone(o, ...)` sooner than that gets undone and the object comes back (8 / 9 / 10 drawn on
  top of each other). For fast counts write the scale keys by hand (see s44). Look at the final frames before finish.py, it shows up there.
- Trap: stopping `finish.py` leaves its ffmpeg running and writing to `out/`; stop that too and delete the half-written files.
- Final: RS_PCT=67 / 2 samples, 4 parallel Blenders, 1,403 frames in about 1 h 47 min; `finish.py` ~4 min. QA sheet of the encode clean. Not heard.

### clap (2026-12-31) - `roblox-videos/clap/`
- "In this town, when somebody claps, gravity turns off." Clapping Clyde hands out free mittens so nobody else can clap, then robs the
  floating town; Steve the pet mosquito lands on his nose and he swats him. Button: the happy town starts to clap ("Uh oh"), the last
  shot floats into the first one. 213 words, 57 shots, 49.5 s, 258 wpm, Adam, 556.5 credits (one take).
- Arm rig, finally clear: `armL=(fwd, out, twist)`. With the arms forward (fwd ~90) `out` only rolls the arm; TWIST moves the hands
  sideways (-33 = palms touch, +40 = wide). With the arms raised (fwd > 100) a positive `out` crosses the FACE; use a negative one.
- Reusable in `engine/videos/clap/shots.py`: `clap()` (hands meet + shock ring), `ring()`, `hands()` (real fingers), `mittens()` + `puffclap()`,
  `flo()` / `lift()` / `swarm()` / `chaos()` (weightless people, props, crowds, whole street), `steve()` mosquito, `jar()`, `truck()` (ice
  cream), `tub()` (Grandma in a bubble bath), `netbag()` (net full of loot), `clyde()` (jetpack), `fball()`, `pitch()`, `ban()`.
- New sounds, no credits: `clap`, `puff`, `buzz` (`engine/tools/sfx_clap.py`); textures: `engine/tools/make_textures_clap.py`.
- Check start / middle / end of every shot, not only the middle: `RS_AT=0.1,0.9 $PY tools/blend.py <slug> preview all`, then
  `$PY tools/triptych.py <slug> 1-14 sheet`. It showed a black first frame and faces hidden behind hands that the middle frames missed.
- A jar or a lid held at the chest covers the face from a level camera: hold it lower and pitch the camera down ~15 degrees.
- Final: 1,494 frames at RS_PCT=67, 2 samples, 4 Blenders at once = ~1 h 35 on 4 CPUs; finish.py ~3 min. No shot needed a re-render.

### masked_lady (2027-01-01) - `roblox-videos/masked_lady/`
- The user asked for "a Japanese urban legend and you trying to survive it": Kuchisake-onna, the lady in the mask ("Am I pretty?").
  Eddie tries grandma's three tricks (so-so, hard candy, "pomade" x3 -> he yells "Potato!"); then he notices candy in her teeth and she runs
  home to brush. Button: the next day the dentist wears a mask -> "Am I pretty?" = the same close-up as shot 1 (loop). Opens "In Japan, if a
  lady in a mask asks..." instead of "In this town" because the topic is a real place's legend.
- Kid-safe: no blood, no cut mouth; the scare is a huge drawn ear-to-ear grin. Checked: the question, the mask, the 1979 panic with kids walked home in
  groups, hard candy, pomade x3, 100 m in 3 s (some versions say 6). "So-so" is only from general retellings.
- 209 words, 48.6 s, 258 wpm, 75 words by 15 s, 56 shots. Voice: one take, 1,115 ElevenLabs credits.
- Reusable in `engine/videos/masked_lady/shots.py`: `jst(day=)` (Japanese street: tiled houses, block walls, poles + wires, vending machine,
  shrine gate, moon), `fogbank()` (drifting fog cards), `tatami()`, `track()`, `dentist()`, `lady()` (long hair, coat, removable mask), `scissors()` +
  `snip()`, `candystorm()`, `candybag()`, `schoolkid()` (yellow hat + box backpack). Sound `snip` (`tools/sfx_masked.py`), textures
  `tools/make_textures_masked.py`.
- Lessons: a fringe made of one box looks like a helmet visor - use small slabs round an arc; a bank of fog at a runner's start hides him;
  `run()` swings both arms, so for a held prop use `walk(..., arm=0, swing=48, bob=0.3)`; scissors pointing at the lens can't be read, hold them up.
- Final render: 1,466 frames at `RS_PCT=67`, 2 samples, 4 Blenders = ~2 h 10 min (foggy street with lights, ~5 s a frame overall). QA: captions sit
  at ~84 % of the height and covered the CANDY and POMADE labels; keep prop labels above ~78 % (aim the camera lower), and check in
  the captioned file, not only in previews. Sound mix not heard by Claude.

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
- Every finished video: put the full YouTube title and description IN THE FINAL REPLY (not only in description.txt) (2026-12-21: "tell me that every time you make a video").
- Roblox videos are separate from Soren Animations (2026-12-14); keep them out of PLAN.md and the results log.
- Openings start with "In this town, ..." (2026-12-14).
- Give the credit cost before starting a video when asked; one video only when asked ("don't make another").
- Stories must be original: learn the pattern from references, never copy their plot, Roblox logos/UI or sounds.
