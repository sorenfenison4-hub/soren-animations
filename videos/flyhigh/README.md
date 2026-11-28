# What if you could fly as high as these animals?

The user, 2026-11-28 (second session that day): "next idea". The fourth LADDER (flea 8.8K, lifespan 6.4K, speed 6.9K in about a
day and a half - all three ladders sit above the channel median of 2.75K, while the newest single powers sit at 1.0-2.8K): one
question, three animals, one number climbing, the top rung hits his body. Animal-powers series, no captions.
Cadence: the last three uploads are cat landing (falls, chin), crab (claws, arms) and the speed ladder (legs, 3 uploads back, so
a ladder is allowed again). Flying and lungs / breath are new for 9+ uploads (the butterfly flew 15 uploads back, shark gills
breathed 9 back); duck, goose and vulture are new to the channel. The axolotl stays next (arms are then 3 uploads after the crab).

## Premise screen (CLAUDE.md, Growth) - written before the art
1. WISH: fly - the most wished-for power there is - and fly above the clouds, over the Himalayas, as high as a jet. The comment
   bubble asks it as "what if you could fly as high as a vulture??".
2. BACKFIRE: the top rung - fly as high as the vulture and you'd black out in under a minute. Up there each breath holds about a
   fifth of the oxygen; the vulture's blood is built to grab it, yours isn't. It hits the very thing you wanted (flying high) and
   your body (your brain switches off, the wings stop, he drops).
3. ICON: a duck, a goose and a vulture - every kid can name them; geese crossing the Himalayas and a vulture hitting a jet are the
   surprise facts the ladder climbs through.
4. FEEL IT NOW: your breath ("each breath holds a fifth of the oxygen" - everyone takes one).
5. SHOW IT: frame 0 = the first rung mid-action, big: he flaps beside a smug duck above the clouds, the Alps below, the altitude
   counter racing up. The backfire (blue lips, the view closes to black, he drops) lands a little past half way, on purpose (ladder
   format), with the reason after it.
6. NUMBER: one live counter - ALTITUDE 6,400 -> 7,290 -> 11,300 m (a jet beside him), the rungs ranked under it; EACH BREATH 5 -> 1
   oxygen dots (a fifth).

Candidates screened the same day (2026-11-28, second session):
- fly-high ladder duck -> goose -> vulture (picked);
- breath-hold ladder (hippo 5 min -> sperm whale 90 min -> Cuvier's beaked whale 3 h 42 min, Quick et al. 2020) - the topic has an
  audience (another channel's breath-hold ranking: 2.5M), but no clean body backfire for the top rung (a slowing heart, collapsing
  lungs and the bends are all tangled up with depth) - keep looking for one;
- axolotl "regrow anything" - next upload (arms are then 3 uploads after the crab);
- porcupine quills -> you'd stab yourself when you fall (Roze et al. 1990) - armour wish again, and falls right after the cat;
- hairy "Wolverine" frog claws -> it breaks its own toe bones to push them out (Blackburn et al. 2008) - fails ICON, claws right
  after the crab;
- spider webs - still no hurt (silk from the rear end);
- "never sleep" ladder (elephant 2 h a day -> frigatebird 42 min in 10-second naps) - no body hurt, weak icon;
- lion roar - no verified hurt.
Live comments: yt-dlp hit YouTube's sign-in check again (not bypassed); vidIQ has 3 credits (calls cost 5+), so the comment bubble
is made up.

## Facts (verified 2026-11-28; article sites are blocked here, so from search summaries of the papers and official pages)
- Mallard: hit by an airliner at 21,000 ft (6,400 m) between Battle Mountain and Elko, Nevada, on 9 July 1962 - the bird altitude
  record before the vulture (Manville 1963, Wilson Bulletin; cited in Laybourne 1974). The Alps top out at Mont Blanc, about 4,800 m.
- Bar-headed goose: crosses the Himalayas on migration; the highest single record of tracked birds was 7,290 m, flown briefly
  (Hawkes et al. 2013, Proc R Soc B; Bangor University) - 98 % of the readings were below 6,000 m; the "roller coaster" flight
  that follows the ground (Bishop et al. 2015, Science 347: 250-254).
- Rüppell's vulture: hit an airliner over Abidjan, Ivory Coast, at 37,000 ft (11,300 m) on 29 November 1973 - the highest bird
  ever recorded (Laybourne 1974, Wilson Bulletin 86: 461-462; Guinness). Airliners cruise at about 10-12 km.
- Blackout: the FAA's time of useful consciousness at 35,000 ft is 30-60 seconds (AC 61-107B); 11,300 m is higher still, so
  "under a minute".
- A fifth of the oxygen: at 11,300 m the air pressure is about 21 kPa, about 21 % of sea level (standard atmosphere), so each
  breath holds about a fifth of the oxygen.
- The vulture's blood: Rüppell's griffon has four haemoglobins with a graded series of oxygen affinities, one of them very high
  (Weber, Hiebl & Braunitzer 1988, Biol Chem Hoppe-Seyler 369: 233-240) - "its blood can grab it".
- Not used: the "geese fly over Everest" story (second-hand, the trackers doubt it), the common crane at 10,000 m and the whooper
  swans at 8,200 m (single sightings).

## Script (60 words)
"Fly like a duck, and you'd soar higher than the Alps. Like a goose, you'd cross the Himalayas. But a vulture once hit a jet,
eleven kilometres up. Fly that high, and you'd black out in under a minute. Each breath holds a fifth of the oxygen. Its blood can
grab it. Yours can't. So he flies with the ducks."

Voice: James, eleven_v4, one take (22.2 s, 305 credits) -> `scripts/vsplice.py` (line 1 at 1.22, the rest at 1.12, gaps 0.10-0.50 s: the
longer ones after "up." for the jet gag and after "minute." for the blackout) -> `public/flyhigh/vo/tight.mp3` (19.1 s), first word 0.15 s.
Word times: Scribe (0 credits) remapped by vsplice, then refined to the loudness chunks with
`scripts/refine_words.py 4,6,1,3,4,7,3,3,8,4,4,5,2,1,5`.

## Build
Fourth ladder, animal-powers series, no captions. Scene `src/FlyHigh.tsx`, all drawn in code:
- the guy = the code-drawn front view (catland rig: explicit hands and feet, `Limb` IK) with feathered `Wings` on his back that swap per
  rung (`Wing`: secondaries hanging off the forearm, primaries fanning from the hand - vulture "fingers" splayed - coverts with scallop
  rows; duck = brown-grey with the blue speculum and white bars, goose = pale grey, vulture = dark brown with pale edges), flapping with
  a per-rung frequency (duck 2.6 Hz, goose 2.0, vulture 0.9-1.8) while he flaps his arms along and his body bobs on the downstroke; new
  face moods: gasp (panting), sleepy (lids closing), out (eyes shut, tongue out), `hyp` = a blue tint on his face and lips (no oxygen);
  Zzz float up from his head while he falls head first;
- front-view birds that wear the same wings: `Duck` (mallard: green head, white collar, chestnut chest, flat yellow bill), `Goose`
  (bar-headed: white head with two black bars, long grey neck with white stripes, orange bill), `Vulture` (Rüppell's: bald pink-grey
  head, amber eyes, white ruff, hooked horn beak, mottled body; `sqx`/`sqy` squash it flat on the jet's nose, `band` = a plaster); a
  small goose V far behind; the airliner with a face from videos/speed, flying left;
- the world climbs, not the camera: altitude `ALT(t)` (5,600 -> 6,400 -> 7,290 -> 11,300 m, then the fall back to 5,500 m from a table
  that ramps up and stops on the wake-up flap) sets his world y (0.5 units a metre); the camera follows him per shot, so the far
  mountains (`Range`: one merged ridge, snow caps, a shade facet and rock strokes per peak, a gradient to the bottom; the Alps placed to
  poke out of the cloud deck at frame 0, the Himalayas placed so Everest's summit passes his eyes at 6.12 s, with a snow plume), the
  clouds (a deck under the duck's height, small clouds up the sides, wisps up high) and the sky (paper tinted bluer with height)
  scroll past at their own depth;
- screen pieces: the ALTITUDE counter (rung, metres, the reference line, the finished rungs ranked under it; red BLACKED OUT / FALLING
  while he drops), labels that follow the ALPS and EVEREST peaks, a stopwatch whose red sector sweeps a minute, the blackout (the view
  closes to a hole round his face, then black, BLACK OUT), EACH BREATH (a breathing cloud with five O2 dots, four pop away: 1/5),
  VULTURE BLOOD / YOUR BLOOD (red cells with faces and little arms: the vulture's grab the drifting O2 dots, yours reach and miss),
  vertical speed lines (the climb and the fall) and a cloud wipe he falls through.
Shots: 0 s duck wings beside the smug duck above the cloud deck, the Alps below (comment bubble "what if you could fly as high as a
vulture??", counter 5,600 -> 6,400 m), QUACK 0.99, HIGHER THAN THE ALPS 1.77; 3.12 POOF goose wings, the duck falls behind, the
bar-headed goose and its V over the Himalayas (6,400 -> 7,290, OVER THE HIMALAYAS 4.50, HONK 5.36); 5.62 POOF vulture wings, the vulture
glides in, 5.74-6.74 the rocket climb past EVEREST 8,849 M (6.12) to 11,300 m (WHOOSH); 6.16 the jet slides in, 6.80 BONK - the
vulture is pressed flat on its nose, peels off at 7.04 and tumbles (feathers, stars, laugh), flaps back with a plaster by 8.35;
11 KM UP 8.70; 9.40 side by side up there: the vulture calm, he gasps (blue creeping in, hand on his chest, GASP); 10.45 close-up:
blue lips, the stopwatch, UNDER 1 MIN 11.33, the view closes 10.95-11.74, BLACK OUT; 12.05 he drops head first, limp, Zzz (counter red,
falling); EACH BREATH 12.62 (1/5 at "fifth" 13.80); CTA 12.78-15.38; VULTURE BLOOD 15.0 (GRAB 15.60); YOUR BLOOD 16.25 (CAN'T 16.72);
17.08 POMF through a cloud, 17.30 awake (GASP), 17.80 POOF duck wings, the duck flies back in from 18.0, QUACK 19.05 = frame 0;
CommentAsk "How high would you fly?" from 17.47; 19.4 loop push.
Sounds: the kit library + two synthesized in `scripts/sfx_fly.py` (quack = a nasal "quack-quack", goose = a "ha-ronk"; numpy formant
bumps on a buzzy source, 0 credits, added to the kit): flap (one per downstroke, quiet), wind beds, whoosh, pop / pfft (POOFs), ticks
and dings (the counter), slide_up + whisper_whoosh (the climb), jet, bonk / thud / squeak + a short crowd laugh, dizzy_birds, gasp,
heartbeat_fast, whoosh_slow + thud (the blackout), whistle (the fall), zap / pop / ding (1/5), squelch / correct / wrong (the blood
panels), snowball (POMF), the CTA's pops 8 dB under the kit default; every effect after frame 0 sits 3 dB lower than written.
Mix check: `FlyFx` is the effects alone (`render.mjs FlyFx work/fx.wav`) - against the voice per 50 ms they sit a median 21.4 dB under
it while he speaks; the closer windows are word edges (the POOFs before "Like" and "But", the BONK on "jet,").
`node scripts/check-loop.mjs Fly` = seamless loop (first vs last 0; frame 0 vs 0.5 s: 38.8, moving).
Thumbnails ("11 KM UP": the top rung - vulture wings, his blue gasping face, the smug vulture with its plaster, the Himalayas below):
`COMP=ThumbTall SCALE=1 node scripts/stills.mjs --bundle 0` (then ThumbWide).
Render: `node scripts/render.mjs Fly renders/flyhigh-1080x1920.mp4 1` (26.5 min on 4 CPUs; 1194 frames, 19.9 s, -21.7 LUFS, peak -6.5 dBFS).
Pop scan (`scripts/popscan.py`): 15 flags, all intended - the POOFs and cuts (3.13, 5.63, 9.40, 10.45, 12.05 out of the black), the
stopwatch and UNDER 1 MIN popping in, the switch to sleepy eyes, the closing view, the cloud wipe, the wake-up and the loop push.
