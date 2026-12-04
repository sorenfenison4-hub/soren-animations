# What if you had an elephant's trunk? (19.27 s)

The user, 2026-12-04: "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s), no captions,
loops without an ending (the last shot returns to the frame-0 picture under the last line).
Cadence: the last uploads are sea slug (head, regrowth), bear (legs) and spiny mouse (skin); PLAN.md said "not regrowth next, or a
single power with eyes / ears / nose". The nose (trunk), breathing and the elephant are new within 3 uploads (the breath ladder is 4 back).

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: breathe underwater (one of the classic wishes) - with a built-in snorkel, walk along the bottom of a river.
2. BACKFIRE: about 2 m down, the water presses on your chest while the air in your lungs is at surface pressure: the tiny vessels in
   the lining round your lungs burst. It hits the very thing you wanted (breathing underwater) and your own body.
3. ICON: elephant (strong); snorkelling with the trunk is less famous than spraying water - the trunk itself is the picture.
4. FEEL IT NOW: breathe in through your nose.
5. SHOW IT: frame 0 = him on the river bottom breathing through his trunk (FWOOP, the tip sucks air), a smug elephant beside him doing
   the same; 3.37 s close-up: his chest X-ray, the lining bleeds (POP), he coughs a spout out of the tip.
6. NUMBER: DEPTH 0 -> 2.0 M (a counter as he walks down the slope).
Risk: a trunk is closer to "weird anatomy" (dolphin blowhole, giraffe neck stalled) than the top wishes - the wish is sold as
"breathe underwater" in the first line. Compare it with the shark / owl and the blowhole.

Other candidates screened: elephant trunk (made); goldfish surviving without oxygen (makes alcohol - not for this audience); wood frog
freezing (bear hibernation 2 back); bee stinger (well known, weak wish); eagle eyes (the owl's catch); endurance ladder (husky -> godwit
11 days nonstop, guts shrink first - mixed rungs, weak top icon); narwhal tusk (the sensing idea is debated); honey badger (the
knock-out story is from a documentary, not a study). Comments: yt-dlp hit the sign-in check on all 8 recent Shorts (not bypassed); view
counts no longer come through the flat channel list (yt-dlp update) - the comment bubble is made up (@trunk_doodle).

## Facts (verified 2026-12-04)
- West 2001, Respiration Physiology 126: 1-8, "Snorkel breathing in the elephant explains the unique anatomy of its pleura": the
  elephant has no pleural space - the lungs are joined to the chest wall by dense connective tissue. Snorkelling with the chest about
  2 m under water, the pressure outside is ~150 mmHg above the air in the lungs; in any other mammal the small vessels of the pleura
  would rupture or leak (West: "should rupture or cause rapid edema"). Elephants do swim / cross rivers snorkelling with the trunk.
  Voice: "Two metres down, the water squeezes your chest until the tiny vessels round your lungs burst." / "An elephant's lungs are
  glued to the inside of its chest, so nothing can tear."
- Not used: the 150 mmHg number (not a picture); West's aquatic-ancestor idea (a hypothesis; only in the description, as "scientists think").

## Script (61 words)
"Breathe underwater with an elephant's trunk, and your lungs would start to bleed. Elephants really do it, with just the trunk sticking
out. Two metres down, the water squeezes your chest until the tiny vessels round your lungs burst. An elephant's lungs are glued to the
inside of its chest, so nothing can tear. But he still follows the elephant in."
Voice: James, eleven_v4, one take (23.1 s, 350 credits) -> `scripts/vsplice.py` (line 1 at 1.2, then 1.14 / 1.12, the last 1.06) ->
`public/trunk/vo/tight.mp3` (19.2 s), first word 0.12 s (hook OK); refined with `scripts/refine_words.py 4,2,7,4,1,5,3,12,1,11,4,7`.

## Build
Scene `src/Trunk.tsx`; rig `src/rig.tsx` (from videos/seaslug); `src/ele.tsx` = the elephant from videos/beetle plus a free trunk tip
(snorkel), a walk cycle and smug brows, `TrunkTip`, and a duck. His trunk is drawn in world space from his face to the snorkel tip
(`HisTrunk`: suck lines / a coughed spout). Set: a river (sand bottom, reeds, far bank, see-through water band in its own flat Layer,
light rays, bubbles, fish); the bottom slopes down in shot D.
Shots: 0 A frame 0, both snorkelling (AIR) - 2.2 B close-up, the big breath, chest X-ray, POP 3.37 (BLEED), coughed spout - 3.95 C an
elephant walks the bottom, its trunk tip pops up by a duck (REALLY, QUACK + laugh, JUST THE TRUNK) - 6.95 D he walks down the slope
(DEPTH 0 -> 2.0 M, 2 METRES, SQUEEZE arrows) - 9.95 X-ray panel YOUR CHEST (wet gap, TINY VESSELS swell, BURST 11.92) - 12.55 X-ray
panel ELEPHANT CHEST (lungs stitched to the wall: GLUED, the squeeze does nothing: NO TEAR) - 16.95 G he wades back in after the
elephant (AGAIN) = frame 0. CTA 12.7; CommentAsk "Would you snorkel with it?" 15.4-16.87. 1156 frames: the frame before the last sits
on boil frame 0. `check-loop.mjs`: seamless loop, hook OK (15.0), hidden cut (5.9).
Thumbnails: the backfire - him snorkelling with the bleeding chest X-ray beside the smug elephant: "LUNGS / POP".
