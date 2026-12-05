# What if you could see in the dark like a bat?

The user, 2026-12-05 (second session): "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s), no
captions, loops without an ending (the last shot returns to the frame-0 picture under the last line).
Cadence: upload after the moose (other sessions the same day made the monkey tail and the moose antlers); the uploads before it are
then moose (ribs, head), tail (rear) and bombardier (rear). Ears, the cave set and the bat as a co-star
with a power (not wings) are new within 3 uploads; the bat was last a co-star in the bat-wings Short (11-20).

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: see in total darkness with sound (echolocation - a superhero power; the owl's "see in the dark" wish, 23K).
2. BACKFIRE: bat calls are louder than a rock concert, right next to your ears - the catch hits the very thing the power runs on
   (your hearing): your own shout would deafen you. Bats tighten a middle-ear muscle before every call.
3. ICON: a bat, hanging upside down, "sees with sound" - every kid knows it.
4. FEEL IT NOW: your ears and your own voice.
5. SHOW IT: frame 0 = him shouting with big bat ears, sonar rings lighting the cave, a smug bat screaming beside him; 2.67 s close-up:
   BANG, his ears ring, flop and go red (EEEEEE, DEAF).
6. NUMBER: 140 decibels on a live meter (TALK 60, CONCERT 115, BAT 140; YOU 120 = damage).
Risk: bat ears (2.6K) stalled before - that was anatomy (big ears), this is a power (see in the dark).

Other candidates screened: electric eel (still no study of how eels avoid shocking themselves - Catania: an open question); cheetah
(no body backfire - overheating disproved, Hetem 2013; only 1 in 10 kills stolen, Scantlebury 2014); mantis shrimp punch (on hold
as a retry, and "no armour" repeats the bombardier); strength / cold / dive / bite ladders (as in PLAN.md 12-05); snake shedding
(weak wish); naked mole rat "never age" (no body hurt).

## Facts (verified 2026-12-05)
- Surlykke & Kalko 2008, PLoS ONE 3: e2036: bats on Barro Colorado Island called at 122-134 dB SPL (open-space species), the two
  over-water Noctilionidae averaged ~137 dB with maximum levels above 140 dB SPL (re 20 uPa at 10 cm from the mouth) - voiced as
  "Some screams pass 140 decibels". Most calls are ultrasonic (too high for us - on screen only: TOO HIGH TO HEAR).
- Middle-ear muscles contract in sync with the call and briefly reduce hearing sensitivity (Henson 1965, J Physiol; Suga & Jen 1975;
  Kick & Simmons 1984) - voiced as "A bat tightens a muscle in its ears before every scream." (A 2024 study says it is not the whole
  story of bat hearing protection - the line only claims the muscle.)
- People: noise above 120 dB can cause immediate harm to the ears (CDC / NIOSH) - "Your ears get damaged at 120". A rock concert is
  about 110-120 dB. "Your own shout would make you deaf" is an inference (a bat-loud call ~10 cm from your ears), said as "would".
- Not claimed: that people have no such muscle (people do have a stapedius reflex).

## Script (59 words)
"See in the dark like a bat, and your own shout would make you deaf. Bats see with sound: they scream, and listen for the echo. Some
screams pass a hundred and forty decibels, louder than a rock concert. A bat tightens a muscle in its ears before every scream. Your
ears get damaged at a hundred and twenty. And it's still dark... so he shouts again."
Voice: James, eleven_v4, one take (25.5 s, 349 credits) -> `scripts/vsplice.py` (line 1 at 1.25 / 1.22, then 1.14 / 1.12 / 1.1, the end
1.06) -> `public/sonar/vo/tight.mp3` (20.0 s), first word 0.13 s (hook OK); word times from the take's alignment, refined per chunk
(`scripts/refine_words.py 7,8,4,2,5,5,3,5,8,3,9,4,1,3`).

## Build
Scene `src/Sonar.tsx` (rig `src/rig.tsx` from videos/bombardier). All in code: a cave (ceiling, stalactites, one low one he walks into),
his bat ears (`Ears`, droop + red), the hanging bat (moods, open mouth, glowing ears, swing to lunge), a moth, sonar rings (arcs,
phase-locked so the loop matches), a decibel meter, an X-ray of the bat's ear (eardrum, three bones, the muscle clamps: SHUT).
New sounds: `scripts/sfx_sonar.py` -> sonar.wav (frame-0 blast), batchirp.wav, echo_ping.wav, tinnitus.wav.
Shots: 0 A frame 0 shout + rings (SONAR) - 1.55 B close-up, bigger shout, 2.67 BANG: EEEEEE, ears flop red, DEAF - 3.4 C the bat
screams at a moth (SCREAM), the echo comes back (ECHO), CHOMP + laugh - 7.15 D the meter 0 -> 140 (TALK / CONCERT / BAT), TOO HIGH TO
HEAR, he air-guitars on "rock concert" - 11.4 E X-RAY: BAT EAR, the muscle shuts the bones on each scream (MUSCLE, SHUT, EVERY SCREAM)
- 14.6 F his ears: the meter's red zone YOU 120, DAMAGE, he winces - 17.0 G he whispers "hi?", walks into the low stalactite (BONK,
dizzy, laugh), then shouts again = frame 0 (AGAIN). CTA 11.45; CommentAsk "Worth your ears?" 15.0-19.52. 1217 frames (the frame before
the last sits on boil wobble 0). `check-loop.mjs`: seamless loop, hook OK (19.4), hidden cut (6.3).
Thumbnails: him in shock with his bat ears glowing red, red rings round his head, the bat laughing: "140 dB / DEAF?".
