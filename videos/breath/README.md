# What if you could hold your breath like these animals?

The user, 2026-12-01 (second session that day): "next idea". The sixth LADDER (speed 29K, flea 8.9K, regrow 6.9K, lifespan 6.6K,
fly-high 2.4K - ladders sit at a median of 6.9K, the last ten single powers at about 2.6K): one question, three animals, one number
climbing, the top rung hits his body. Animal-powers series, no captions.
Cadence: the last uploads are orca (teeth), porcupine (quills, skin, falls) and the regrowth ladder (3 back, so a ladder is allowed
again). Breath / lungs were last in the racehorse (lungs bleed, 4 back) and the fly-high ladder (7 back); bones last in the gibbon.
Hippo, sperm whale and painted turtle are new to the channel (the turtle Short was 34 uploads ago, a different catch).

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: hold your breath for as long as you like - stay underwater for hours (the breathe-underwater wish: gills 4.7K, shark
   gills 4.2K; another channel's breath-hold ranking got 2.5M). The comment bubble asks it as "what if you could hold your breath
   like a turtle??".
2. BACKFIRE: the top rung - a painted turtle lasts over five months under the ice without one breath, but without air acid builds up
   in its body, and its own shell soaks it up (it releases carbonate and stores the acid) - after about 165 days the shell has gone
   soft (weaker, bends more easily). You have no shell, so your bones would have to do it: your bones would go soft. It hits the
   very thing you wanted (staying under) and your body (bendy legs, he flops on the ice).
3. ICON: a hippo, a whale and a turtle - every kid can name them; hippos sinking to the riverbed, whales diving and turtles
   sleeping under the ice are the tricks the ladder climbs through.
4. FEEL IT NOW: the first words are "Hold your breath" - everyone watching tries it.
5. SHOW IT: frame 0 = the first rung mid-action, big: he bounces along the riverbed beside a smug hippo, cheeks puffed, the NO AIR
   counter racing. The backfire (the turtle's soft shell, then his own legs bending like noodles) lands at about two thirds, on
   purpose (ladder format).
6. NUMBER: one live counter - NO AIR 5 MIN -> 90 MIN -> 5 MONTHS (it turns into a calendar: NOV -> APR), the rungs ranked under it.

Candidates screened the same session (the strongest wish that passed all six was kept):
- breath-hold ladder hippo -> sperm whale -> painted turtle (PICKED) - the top-rung backfire that earlier screens were missing turned
  up: the turtle's own shell goes soft (Odegard et al. 2018), and in people the skeleton is what buffers acid (Bushinsky). Not the
  squeeze's boneless puddle: bendy legs.
- dolphin tail (swim like a mermaid -> a dolphin's tail is its backbone, its legs are gone: you'd never walk again) - the bat
  wings' limb-swap catch again, the dolphin was a co-star before.
- frog skin breathing (breathe underwater through your skin -> it has to stay wet, in the sun you'd suffocate) - the frog's famous
  trick is its tongue, not its skin; breathe-underwater for the third time as a single.
- emperor penguin fasting (four months without food -> you burn almost half of yourself) - weak wish.
- monkey tail (a fifth hand -> no verified hurt; another channel's "What if we grow a tail?" got 8.7M - keep looking for a catch).
- reindeer antlers (regrow bone fast -> it pulls minerals out of your ribs) - no wish, antlers are anatomy.
- dolphin speed (54 km/h -> above that, bubbles burst on the tail and it hurts) - a speed limit, and the pain is only in the press
  coverage, not the paper (Iosilevskii & Weihs 2008).
- kangaroo legs (9 m hops -> you could never walk, only hop) - no hurt, the kangaroo was the flea ladder's first rung.
Live comments: yt-dlp could not reach YouTube's comment host this session (the network refused it; not bypassed); vidIQ is out of
credits until 12-06, so the comment bubble is made up.

## Facts (verified 2026-12-01 from search summaries of the papers and official pages; most article sites are blocked here)
- Hippo: when it is under water its ears and nostrils shut, and it can hold its breath for five minutes (National Geographic; the
  Cincinnati Zoo says up to 5 minutes for adults). Hippos are too dense to float: they push off and walk or bounce along the riverbed
  (San Diego Zoo, Snopes), and rise to breathe, even asleep. Not used: the 30-minute figure (only in two zoo pages).
- Sperm whale: can hold its breath for up to 90 minutes (DOSITS, NOAA-linked); NOAA Fisheries gives about 45 minutes for an
  average deep dive (to about 2,000 ft); a NOAA AFSC report says more than 2 hours in extreme cases. Voice: "an hour and a half".
- Painted turtle: survives 3-4 months at 3 °C with no oxygen at all; slow metabolism plus the shell, which releases carbonate buffers
  and takes up lactic acid (Jackson 2002, J Physiol 543: 731-737); adults survive anoxia for about 170 days at 3 °C. After 165 days
  (~23 weeks) without oxygen the shells were weaker and easier to deform; unchanged at 60 and 130 days (Odegard et al. 2018, J Exp
  Biol 221: jeb189944 - the authors add that this is probably longer than a wild turtle stays down). Voice: "five months under the
  ice, without one breath ... and goes soft".
- People: in metabolic acidosis the skeleton is the buffer - bone mineral dissolves (carbonate, phosphate) and bone calcium is lost
  (Bushinsky, Eur J Nutr 2001; Curr Opin Nephrol Hypertens 2004). So without a shell, your bones would soak up the acid.
- Safety (description): holding your breath under water can make you black out without warning - never practise it in water.

## Script (60 words)
"Hold your breath like a hippo, and you'd last five minutes underwater. Like a sperm whale, an hour and a half. But a painted turtle
lasts five months under the ice, without one breath. Acid builds up. Its shell soaks it up, and goes soft. You have no shell. Your
bones would go soft. So he's back to the hippo."

Voice: James, eleven_v4, one take (22.64 s, 310 credits; Scribe word times 0 credits) -> `scripts/vsplice.py` (line 1 at 1.2, the
rest at 1.15, pauses 0.05-0.55 s) -> `public/breath/vo/tight.mp3` (19.08 s), first word 0.16 s in the video (`check-hook.py`: hook OK).
Word times refined with `scripts/refine_words.py 6,6,4,5,5,5,3,3,8,4,5,6`.

## Build
Scene `src/Breath.tsx`; the guy rig `src/rig.tsx` (from videos/orca, plus: moods hold (puffed cheeks + pursed lips + blush), sleep,
shock, proud; `legW` / `armW` = rubbery limbs that wobble like noodles (`wavyD`); `XGuy` = his X-ray: a navy body with bones that
turn red-orange with `acid` and go wavy with `soft`). New pieces: a front-view `Hippo` (eye bumps, nostrils shut on top of a huge
muzzle, moods smug / sleep / happy / shock, `tuck` for the bounce, `sq` landing squash), a side-view `SpermWhale` (block head, narrow
toothed lower jaw, wrinkles, blowhole, flukes that beat) with sonar `Clicks`, a side-view `PaintedTurtle` (dark olive carapace sampled
so it can wobble `soft` and dent where it is poked, red-barred rim, yellow plastron, yellow / red stripes on the head, neck and legs),
`TurtleXRay` (shell bone with the ribs fused in and the spine inside its top, skull, neck, legs; acid dots build up in the body and
migrate into the shell, which turns red-orange and goes soft), a river set (far banks, rays, a riverbed with pebbles and swaying weed,
fish), a deep-sea set (darkening, far fish, marine snow streaming up), a frozen pond (winter sky, bare far trees, an ice sheet with snow
that piles up in a time-lapse, a snowman that builds itself, a muddy bottom with dead leaves and reed stubs), a `Wipe` (a rising
curtain of bubbles that hides each change of place), the NO AIR counter with ranked rungs (3:50 -> 5:00, 5 -> 90 MIN, DAYS -> 5 MONTHS
with the month names), a dashed "missing shell" on his back with a red X, an X-ray scan line that swaps him to `XGuy` and back.
Shots: 0 s the river - the hippo has just landed on the riverbed (THUD, mud puffs) and he bounces beside it, cheeks puffed (comment
bubble "what if you could hold your breath like a turtle??", @bubbles_doodle, 3.3K); 2.44 5:00 (ding, 5 MIN); the hippo dozes off
(Zzz, snore), floats up for air in its sleep and sinks back down onto him, 3.14 SQUASH; 3.52 bubble wipe -> the deep sea: he sinks
upright beside a diving sperm whale, pinching his nose, 5.21 90 MIN; 5.86 bubble wipe -> the frozen pond: he sits in the mud with his
hands behind his head beside the painted turtle, the counter counts days, 7.3-8.1 time-lapse (snow piles up, the snowman builds, month
names NOV -> MAR), 8.08 5 MONTHS (red), 9.58 0 BREATHS; 10.55 cut to the turtle: X-RAY: PAINTED TURTLE 10.8, ACID 10.87, the dots
soak into the shell (SOAKS IT UP 12.45), 13.3 the camera pulls back: he pokes the shell with a reed, 13.39 SQUISH, SOFT (laugh 13.96);
14.30 cut to him: 14.75 the dashed shell on his back, 14.93 red X + NO SHELL (buzzer); 15.70 X-ray scan: the acid goes into his bones,
16.14 SOFT BONES; 16.45 noodle legs and arms, 16.86 he flops into the mud (THUD, dizzy, laugh); 17.42 bubble wipe back to the hippo,
thumbs up at "back", they bounce on in step with frame 0 -> push 19.46.
CTA 13.95-16.55; CommentAsk "Where would you dive first?" from 17.55.
`node scripts/check-loop.mjs Breath` = seamless loop (frame 0 vs 0.5 s: 32.1, moving). Pop scan (half-size preview): 58 flags, all on
the comment bubble's pop-out, the bubble wipes, the two cuts, the sticker / panel pops, the counter bumps, the flop and the loop push.
Mix: the effects-only `BreathFx` render mixed with the voice in ffmpeg (voice 19.5 dB over the effects, median, while he speaks;
effects that sat on words - the squash, the poke, the noodle boings, the wipe bubbles - lowered or moved into pauses).
Render: `node scripts/render.mjs Breath work/breath-raw.mp4 1` (12.6 min on CPU); the sleeping Zzz were then hidden once the hippo lands
on him (they crossed SQUASH), so frames 180-215 were re-rendered (`render.mjs Breath work/patch.mp4 1 180-215`) and spliced in (trim +
concat, crf 16; the seams match the full render to encoding noise); sound = `BreathFx` + the voice mixed in ffmpeg (`work/mix0.wav`)
and muxed in. Final: 1080x1920, 60 fps, 19.97 s (1198 frames), -21.5 LUFS, true peak -5.0 dBFS.
