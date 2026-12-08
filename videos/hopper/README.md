# What if you could jump like a froghopper?

The user, 2026-12-08: "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s), no captions,
loops without an ending. The uploads before it are eat (stomach), frog claws (hands) and cold (cells); PLAN asked for a single with
eyes, legs or breath and no ladder - legs / back and the bug co-star are new within 3 uploads.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: super jump (a classic superpower wish; the flea ladder 8.9K was a ladder, this is the single version).
2. BACKFIRE: the jump itself breaks you - a froghopper takes off at about 400 g; ejection seats (15-25 g) already crack the spine of
   about one pilot in four. The catch hits the very thing you wanted (the jump) and your own body (your back).
3. ICON: weak check - the froghopper / spittlebug (the "spit" foam on garden plants) is the insect high-jump record holder, not a
   playground animal (like the bombardier, horror frog, sea slug). Compare with them.
4. FEEL IT NOW: your back / spine (sitting while watching).
5. SHOW IT: frame 0 = him launching off the grass with bug legs, the smug froghopper launching beside him (BOING); ~2.5-3 s close-up X-ray
   flash: his spine CRUNCHes into a zigzag at takeoff.
6. NUMBER: 400 G vs 20 (a live meter), 200 meters for you.

Other candidates screened: bee UV eyes (weak wish, the "UV burns your retina" link is shaky); eagle eyes (no body hurt); electric eel
(self-shock still open); chameleon colour change (social, not body); naked mole rat no air (right after the breath ladder); water
strider (the "it doesn't work" catch); crocodile bite (no body hurt).

## Facts (verified 2026-12-08)
- Froghopper (Philaenus spumarius) jumps up to 70 cm (Burrows 2003, Nature 424: 509; Guinness "highest jump by an insect"); it is
  6.1 mm long (Burrows) -> about 115 times its length ("over a hundred times its own length"). For a 1.8 m person: about 200 m (our
  arithmetic, said as "for you").
- Takeoff: force over 400 times its body weight / about 400 g (Cambridge press release; NPR 2003: "400 Gs"; Guinness: 414).
- Ejection seats: vertical acceleration about 15-25 g; vertebral (compression) fractures in about 20-30 % of ejected crew (Bone & Joint
  abstract; a 1996-2006 series: 24 %) -> "about twenty... one pilot in four cracks his spine".
- "The bug is tiny, so it barely feels it" (small bodies take high g far better - scaling) and "the takeoff would break your back / you'd
  fold in half" are the inference for a person (voiced as "would").

## Script (65 words)
"Jump like a froghopper, and the takeoff alone would break your back. It jumps over a hundred times its own length. For you, that's two
hundred meters. But it launches at four hundred G. Ejection seats hit about twenty... and one pilot in four cracks his spine. The bug is
tiny, so it barely feels it. You'd fold in half. But he still wants one more jump."
Voice: James, eleven_v4, one take (26.2 s, 354 credits; ElevenLabs flow JW0XV9IhL2gssLQm7Z9m, generation CLG9leZKt6td2teP7Q6E). Word
times in `public/hopper/vo/words-take.json`. Tightened with `scripts/vsplice.py` (line 1 at 1.2, then 1.14 / 1.12, the end 1.10 / 1.06)
-> `public/hopper/vo/tight.mp3` (21.3 s), first word 0.12 s (hook OK); word times in `src/data/words.json`.

## Build
Scene `src/Hop.tsx` (rig `src/rig.tsx` from videos/frogclaws, plus a `noLegs` flag so his froghopper legs replace the rig's legs). All in
code: a garden lawn (hedge, flowers, tall blades), his green spiky bug legs (`HisLegs`, folded / kicked straight), the froghopper
(wedge body, frog face, jump legs, moods), a ruler, a 200 m tower panel, a G-meter, a jet with an ejection seat, an X-ray panel of four
pilot spines.
Shots: 0 A frame 0 he and the bug launch off the lawn (BOING, dust) - 1.45 B close-up crouch, 2.58 the kick CRUNCHes his spine (XGuy
flash, red crack), he crumples (YOUR BACK) - 3.45 C the bug at real size jumps a ruler: 6 MM, 70 CM, counter 0 -> 115x ITS LENGTH - 6.05
D FOR YOU: a tiny you shoots up beside a tower, METERS 0 -> 200 - 8.2 E G-meter, the bug launches (ZOOM), needle 0 -> 400 (400 G) - 10.8 F
the ejection seat fires him out of a jet (BANG), small gauge 20 G - 12.8 G X-RAY: EJECTED PILOTS, four spines, 1 IN 4, one CRACKs (CTA
12.85) - 15.25 H the bug POOFs to real size, a 400 G arrow bounces off it (TINY, EASY) - 17.75 I he tries again: FOLD (X-ray flash,
accordion squash, dizzy, laugh), IN HALF - 19.15 J he springs back up, ONE MORE, crouches beside the bug and launches = frame 0.
CommentAsk "Would you still jump?" 15.55-19.1. 1307 frames (21.78 s; the frame before the last on boil wobble 0; the kick finishes one
frame before frame 0). `check-loop.mjs`: seamless loop, hook OK (53.8), hidden cut (7.2).
Thumbnails: the crunch - X-ray zigzag spine, the bug laughing: "400 G / SNAPS HIM".
