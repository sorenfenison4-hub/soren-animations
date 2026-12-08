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
times saved in `public/hopper/vo/words-take.json`. The take's audio still has to be downloaded to `public/hopper/vo/take.mp3` (the
download was refused by the session's permission check on 2026-12-08), then tightened to about 21 s with `scripts/vsplice.py` /
`scripts/tighten.py`.

## Build plan (from videos/frogclaws: rig.tsx with XGuy, scene layout, LoopOut cut loop)
A 0.0 frame 0: low angle, he and the smug froghopper launch off the grass together (BOING, dust), HookTitle-style comment bubble
"what if you could jump like a froghopper??"; B ~1.5 close-up crouch -> takeoff at "back" (~2.8 tightened): X-ray flash, spine zigzags,
CRUNCH, eyes pop, he crumples (BROKEN BACK); C bug's jump arc, counter 0 -> 115 X ITS LENGTH; D him vs a 200 m tower (200 M, tiny dot);
E G-meter 0 -> 400 (the bug's needle), F ejection seat pops a pilot doodle out (20 G, 1 IN 4 cracked spine X-ray), CTA here;
G the tiny bug shrugs (EASY) vs him folded like a lawn chair (FOLD) + laugh; H he crouches for one more jump = frame 0.
CommentAsk "Would you still jump?".
