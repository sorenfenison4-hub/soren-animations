# What if you had a horror frog's claws?

The user, 2026-12-06: "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s), no captions,
loops without an ending. Cadence: other sessions the same day made the cold and eat ladders; upload this between them (cold -> frog claws -> eat), so the
uploads before it are cold (cells), sonar (ears) and moose (ribs, head) - hands / claws and the frog co-star are new within 3 uploads.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: claws that pop out of your hands on demand (the Wolverine wish - a classic superpower).
2. BACKFIRE: the claws are bare bone; to use them the frog snaps the tips loose and they burst out through its own skin - the
   catch hits the very thing you wanted (popping them) and your own body: every use stabs ten holes in your fingertips.
3. ICON: weak check - a frog every kid can name, the "horror / hairy frog" with claws is an internet-famous fact, not a playground one
   (like the spiny mouse 6.7K and the sea slug 3.6K; the bombardier, 1.3K, was weak here too). Compare with them.
4. FEEL IT NOW: your fingertips.
5. SHOW IT: frame 0 = him popping bone claws out of both fists (SHING), slicing a tossed melon, a smug horror frog beside him with its
   claws out; ~3-4 s close-up: the claws burst out through his fingertips (RIP, OUCH, red dots, eyes pop).
6. NUMBER: 8 claws, 8 holes (the frog) vs 10 fingertips (you).

Other candidates screened: immortal jellyfish (used as the lifespan ladder's top rung); basilisk "run on water" (the catch is "it
doesn't work"); eagle / mantis shrimp eyes (no body hurt / "it doesn't work"); cat's claws (no verified backfire); kangaroo legs
(no body hurt); strength ladder (repeats the dung beetle).

## Facts (verified 2026-12-06)
- Blackburn, Hanken & Jenkins 2008, "Concealed weapons: erectile claws in African frogs", Biology Letters 4: 355-357: in Trichobatrachus
  robustus (the hairy / horror frog) and Astylosternus the end bones of toes II-V of the hind feet are claw-shaped -> 8 claws (4 per foot).
  The claws are bone with no keratin sheath ("bare bones"). At rest the sharp tip sits in the toe, held to a small bony nodule by
  collagen; the authors propose that when a muscle flexes the claw, it breaks away from the nodule and pierces the skin of the toe tip.
- Whether / how the claws go back in and how the skin heals "remains to be seen" (Blackburn, Harvard press release 2008) -> "How do they go
  back in? No one knows." Popular sites that say they retract and heal fast cite no study - not used.
- "You'd get ten holes in your fingertips" is the inference for a person with the same claws in the fingers (voiced as "would").

## Script (59 words)
"Get a horror frog's claws, and every time you pop them, they'd stab out through your own skin. Its claws are bare bones inside its
toes. One flex, and they snap loose and burst through the skin. Eight claws, eight holes. How do they go back in? No one knows. You'd
get ten holes in your fingertips... but he still pops them out."
Voice: James, eleven_v4, one take (23.1 s, 328 credits; ElevenLabs flow SEpX9HdKlHNRnGy8wBVx). Word times saved in
`public/frogclaws/vo/words-take.json`. The take's audio still has to be downloaded to `public/frogclaws/vo/take.mp3`.
Tightened with `scripts/vsplice.py` (line 1 at 1.22, then 1.14 / 1.12, the end 1.08 / 1.06) -> `public/frogclaws/vo/tight.mp3` (18.3 s),
first word 0.18 s (hook OK); word times in `src/data/words.json`.

## Build
Scene `src/Frog.tsx` (rig `src/rig.tsx` from videos/sonar). All in code: a jungle stream bank with a log, the horror frog (moods,
"hair" strands, toe claws, red dots, shrug, melon toss), bone claws on his fingertips (`HisClaws`, blood drops), a watermelon that
splits, an X-ray of a frog toe (bone claw + nodule + collagen ties + muscle: FLEX, SNAP, BURST), two hands with ten plasters.
Shots: 0 A frame 0 he slashes a flying melon (SHING) beside the smug frog - 1.55 B close-up, the claws rip out of his fingertips at 2.50
(RIP, OUCH, tears, STAB, YOUR OWN SKIN) - 4.85 C X-RAY: FROG TOE (BARE BONE, NO SHEATH) - 7.75 D closer: FLEX, SNAP 8.85, BURST 9.76 -
10.75 E the frog's feet: CLAWS 0 -> 8, 8 HOLES, it shrugs - 12.5 F he pushes a claw back (NOPE), scratches his head: POKE, BOING, dizzy,
laugh, ??? - 14.6 G YOUR HOLES 0 -> 10 (plasters slap on) - 16.85 H he grins, the frog tosses a new melon, SHING = frame 0.
CTA 10.95; CommentAsk "Would you still pop them?" 14.7-17.7. 1128 frames (18.8 s; the frame before the last on boil wobble 0).
`check-loop.mjs`: seamless loop, hook OK (31.4), hidden cut (1.6). Note: the z=1000 layer is not drawn above camera k 3.9.
Thumbnails: the rip moment - claws through his bloody fingertips, eyes popping, the frog laughing: "THROUGH / HIS SKIN".
