# What if you could grow antlers like a moose?

The user, 2026-12-05 (second session): "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s),
no captions, loops without an ending (the last shot returns to the frame-0 picture under the last line).
Cadence: another session made the monkey tail the same day (PLAN U40), so the order is bombardier, monkey tail, moose (U41). Head-top
bone / ribs and the moose are new within 3 uploads.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: grow bone faster than anything - a crown of antlers in weeks (the channel's best theme, regrowth: axolotl 36K, starfish 27K).
2. BACKFIRE: the calcium comes out of your own skeleton - deer pull almost a quarter of the minerals out of their ribs while the
   antlers grow; grow them like that and your ribs would crack (an inference from that bone loss, voiced as "would").
3. ICON: a moose / reindeer with antlers - every 6-year-old knows it.
4. FEEL IT NOW: your ribs.
5. SHOW IT: frame 0 = antlers shoot out of his head while he chugs milk beside a smug moose; 2.55 close-up: his chest X-ray, calcium
   climbs out of the ribs into the antlers, CRACK at 3.64.
6. NUMBER: 2.5 cm a day (a time-lapse + ruler), 36 kg in one summer (a live counter), -23 % (a rib meter).
Risk: the wish is softer than "fly" or "a killer bite" (antlers are a crown and a weapon more than a superpower) - compare with the
regrowth singles. Other candidates screened: poison dart frog skin (the frog's own immunity is unsettled, 2017 vs 2021); pufferfish
(weak wish, the stomach numbers are only in press); electric eel (self-shock still open); eagle eyes (sideways deep fovea - no body
hurt); cheetah (overheating is a myth, Hetem 2013). Comment bubble made up (@antler_doodle).

## Facts (verified 2026-12-05)
- Guinness World Records, fastest-growing mammalian tissue: deer antlers, up to ~2.5 cm a day; a big bull moose grows a ~36 kg set
  in one summer (~0.5 kg a day). US Fish and Wildlife Service: moose antlers up to about an inch a day.
- Banks et al. 1968 (cited in Chapman 1975 and later reviews): during antler growth deer resorb skeletal minerals, up to 23 % in the
  ribs mid-growth ("physiological osteoporosis"), back below 3 % when the antlers are done. Measured in deer (mule deer), so the voice
  says "Deer pull it out of their own skeleton".
- Not a study fact: that your ribs would crack - an inference from that much bone loss (said as "would").

## Script (58 words)
"Grow bone as fast as a moose grows antlers, and your own ribs would crack. Antlers grow two and a half centimeters a day.
Thirty-six kilos in one summer. But the calcium has to come from somewhere. Deer pull it out of their own skeleton... almost a
quarter from the ribs. So he's drinking a lot of milk."
Voice: James, eleven_v4, one take (22.0 s, 303 credits) -> `scripts/vsplice.py` (line 1 at 1.22, then 1.12 / 1.1, the last 1.06)
-> `public/moose/vo/tight.mp3` (18.9 s), first word 0.12 s (hook OK). Word times from the generation's alignment.

## Build
Scene `src/Moose.tsx` (rig `src/rig.tsx` from videos/bombardier). All in code: a palmate antler (grows by scale), the moose (side view,
moods, bell, nods), a milk carton, a ruler, a sun / moon day dial, a KG counter, a deer X-ray with a calcium stream, a rib meter.
Shots: 0 A frame 0 he chugs milk, antlers shoot out (FWOOMP), sets the carton down, grins at the moose - 2.55 B close-up: X-ray, the
calcium climbs out of his ribs, CRACK 3.64 - 4.25 C the moose time-lapse, DAY 1-4, a ruler, 2.5 CM A DAY - 7.0 D his antlers swell,
36 KG, he wobbles and topples (THUD 9.06 + laugh) - 9.55 E lying there: CALCIUM? FROM WHERE? - 12.0 F X-RAY: DEER, the calcium
stream, OUT OF ITS RIBS, RIB MINERALS 100 -> 77 %, -23 % - 16.45 G he gets up, the antlers drop off (CLUNK, they shed), he tosses them,
picks up the milk, GLUG, new antlers sprout = frame 0. CTA 12.45; CommentAsk "Would you trade your ribs for antlers?" 15.95-18.77.
1156 frames. `check-loop.mjs`: seamless loop, hook OK (20.2), hidden cut (6.3).
Thumbnails: the 36 kg antlers wobbling beside the smug moose: "36 KG / CRACK".
