# What if you had a monkey's tail?

The user, 2026-12-05 (second session): "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s), no
captions, loops without an ending (the last shot returns to the frame-0 picture under the last line).
Cadence: the last uploads are bombardier (rear end, made, not up yet), bear (legs), Fool's Mate (chess one-off) and trunk (nose).
Risk: the tail sits at the same end of the body as the bombardier's burn - upload it at least a day after the bombardier; the opening
(hanging upside down in a jungle tree) and the animal are new.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: a tail - hang upside down from any branch, a fifth hand (another channel's "What if we grow a tail?" got 8.7M).
2. BACKFIRE: one hard yank on it could make you wet your pants - the nerves for your bladder leave the spine right above the tailbone;
   cats with a badly pulled tail can lose bladder control. Hits your body, with a kid-friendly gag.
3. ICON: a monkey hanging by its tail.
4. FEEL IT NOW: you are sitting on your own tailbone.
5. SHOW IT: frame 0 = him hanging by his tail eating a banana beside a smug monkey; 1.9 s the monkey yanks it, 2.35 close-up UH OH +
   a puddle (2.9 s).
6. NUMBER: YOUR TAIL BONES 0 -> 4 (X-ray, glowing one by one) + PEE CONTROL 100 -> 0 % on the cat.
Weak spots: the human side is an inference (said as "could"); the cat fact is from vet medicine, not a monkey study.

Other candidates screened: cobra venom (bite your own tongue - venom release is voluntary, the backfire does not hold; "20 people"
is a press number); peregrine dive (the 10 g pull-out is only a model, 3 g measured; blackout repeats the fly-high); immortal jellyfish
(used as the lifespan rung); snake shedding (weak wish); deer antlers (no wish); lobster "immortal" (the molt catch is the crab's,
press numbers); naked mole rat (weak icon). Comments: not re-read (read by the bombardier session the same day: 0 comments on the
newest); the comment bubble is made up (@swingy_doodle).

## Facts (verified 2026-12-05)
- Tail-pull injuries in cats (veterinary neurology: VIN talk by Flegel; Clinician's Brief; Vet Times): the pull stretches the sacral /
  caudal nerves; damage to the pelvic and pudendal nerves costs urine (and stool) control; most cats recover (one study: 90 % regained
  urination control, most within a month) - voiced as "can lose control of their pee".
- Human anatomy: the bladder nerves (S2-S4) leave the spine through the sacrum, directly above the coccyx; the coccyx is usually 4
  fused vertebrae (3-5).
- Spider monkeys: the prehensile tail can hold the whole body weight; the bare underside of the tip has fingerprint-like ridges
  (Wisconsin Primate Info Net) - the ridges only in the description.
- Not a study fact: that a yank on a human tail would do the same - an inference (said as "could").

## Script (65 words)
"Get a monkey's tail, and one hard yank could make you wet your pants. Your bladder's nerves leave the spine right above your tailbone.
Cats with a badly pulled tail can lose control of their pee. A spider monkey hangs its whole weight from its tail. You already have a
tail. Four tiny bones you're sitting on. But he still hangs out with the monkey."
Voice: James, eleven_v4, one take (22.3 s, 349 credits) -> `scripts/vsplice.py` (line 1 at 1.24, then 1.14 / 1.14 / 1.12 / 1.1 / 1.1,
the last 1.06) -> `public/tail/vo/tight.mp3` (18.1 s), first word 0.13 s (hook OK). Word times from the generation's alignment.

## Build
Scene `src/Tail.tsx` (rig `src/rig.tsx` from videos/bombardier). All in code: a jungle tree with a long branch, leaves and vines, a log,
the monkey (moods, IK arms, hangs upside down, swings), the cat (walks, YOWL with fur up, shame, glare), furry tails along cubics that
coil round the branch, puddles, a banana, the X-ray of his lower back (side view: lumbar spine, sacrum with nerve holes, 4 tailbones,
the tail's bone chain, the bladder with a valve; the nerves zigzag and flash when the tail is yanked).
Shots: 0 A frame 0 he hangs by his tail eating a banana beside the smug monkey - 1.9 the monkey yanks his tail (YANK), he flips and
lands (THUD 2.3) - 2.35 B close-up: UH OH 2.85, a puddle + WET 3.33, the monkey laughs - 3.8 C X-RAY: YOU, BLADDER NERVES, the tail is
yanked at 6.23, the nerves zigzag, drips - 6.95 D a cat walks past, he steps back onto its tail, YOWL 7.9, PEE CONTROL 100 -> 0 %, a
puddle, OOPS + laugh - 10.25 E the monkey lets go and swings by its tail (NO HANDS, FULL WEIGHT) - 13.15 F he sits on a log, X-ray,
YOUR TAIL BONES 0 -> 4, SITTING ON IT - 16.1 G he springs up (WHEE), wraps the tail round the branch = frame 0. CTA 10.4; CommentAsk
"Would you still want one?" 13.3-16.02. 1111 frames. `check-loop.mjs`: seamless loop, hook OK (20.0), hidden cut (5.9). Final: 18.56 s, -20.3 LUFS; frames 715-788 re-rendered and spliced in (NO HANDS hides when FULL WEIGHT pops).
Thumbnails: him in the puddle covering up, the monkey hanging above: "ONE YANK / = WET".
