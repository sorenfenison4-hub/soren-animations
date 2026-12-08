# What if you could dive like a sperm whale?

The user, 2026-12-08: "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s), no captions,
loops without an ending. Cadence: the uploads before it are eat (stomach), frog claws (hands) and cold (cells) - breath / lungs and the
deep sea are new within 3 uploads. Note: the eat ladder (the upload right before) has a blue whale rung - a different whale, but put a
single power between them if the order allows.
Comments (vidIQ channel comments, 5 credits): no animal-power suggestions; one viewer asked why the whale in the eat Short eats backwards.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: dive to the deep ocean on one breath (the breathe-underwater wish).
2. BACKFIRE: the depth itself - the water squeezes the air in your chest ~100x at 1 km; the whale's chest folds and its lungs collapse
   on purpose, your stiff ribs can't - the dive you wanted crushes your lungs.
3. ICON: a whale every kid can name, the deep diver of the ocean (sperm whale vs squid).
4. FEEL IT NOW: your chest / your breath.
5. SHOW IT: frame 0 = him diving head first beside a huge smug sperm whale (SPLASH); 2.42 close-up: his chest CRUNCHes narrow, the air
   bursts out of his mouth.
6. NUMBER: 1 KM down, the air squeezed 100x smaller (a beach ball shrinks to a marble).

Other candidates screened: eagle eyes, mantis shrimp eyes (no body hurt / "it doesn't work"); kangaroo legs, cheetah (no body hurt);
crocodile bite (teeth a 5th time); pit-viper heat vision ("it doesn't work" in a warm body); horned-lizard blood squirt (no wish);
penguin salt gland (weak wish, the cold ladder's penguin).

## Facts (verified 2026-12-08)
- Sperm whales regularly hunt about 1,000 m down (routine dives ~400-1,200 m; deepest records about 2,000 m) -> "a kilometer down".
- Pressure rises about 1 atmosphere per 10 m; at 1,000 m ~101 atm, so a gas volume shrinks to ~1/100 (Boyle's law).
- Marine mammals have flexible chests and their lungs collapse at depth (Scholander's model; collapse depth estimates vary by species,
  ~20-160 m) -> "its chest just folds in, and its lungs go flat".
- Breath-hold divers get "lung squeeze" (pulmonary oedema, coughing blood): DAN / UC San Diego survey 2023, 140 events, mean depth 43 m;
  a review cites coughing blood in ~88 % of divers at 56-76 m -> "free divers cough up blood way shallower than that" (gauge: ~40 M).
- "The deep sea would crush your lungs" is the inference for a person at the whale's depth (voiced as "would").

## Script (57 words)
"Dive like a sperm whale, and the deep sea would crush your lungs. It hunts a kilometer down, on one breath. Down there, the water
squeezes the air in you a hundred times smaller. The whale's chest just folds in, and its lungs go flat. Yours can't. Free divers
cough up blood way shallower than that. So he dives anyway."
Voice: James, eleven_v4, one take (23.5 s, 319 credits; ElevenLabs flow SdJVmecnBx64jXHAyJIG), word times in
`public/dive/vo/words-take.json`. Tightened with `scripts/vsplice.py` (line 1 at 1.22, then 1.14 / 1.12, the end 1.06) ->
`public/dive/vo/tight.mp3` (18.8 s), first word 0.12 s (hook OK); word times in `src/data/words.json`.

## Build
Scene `src/Dive.tsx` (rig `src/rig.tsx` from videos/frogclaws; the sperm whale from videos/breath). All in code: a world-space sea
(sky, surface line, light -> deep gradient, rays, marine snow), the whale (moods, jaw), a squid, a beach ball, pressure arrows, a chest
cross-section X-ray (whale: hinged ribs fold in, lungs go flat; you: stiff ribs crack), a depth gauge.
Shots: 0 A frame 0 he dives head first beside the whale (SPLASH) - 1.55 B close-up, CRUNCH at 2.42 (air bursts out, YOUR LUNGS) -
3.45 C the whale dives: DEPTH 0 -> 1,000 M, CHOMPs a squid, ONE BREATH - 6.25 D he holds a beach ball: SQUEEZE x1 -> x100, it shrinks to a
marble (100x SMALLER, ???, laugh) - 10.15 E X-RAY: SPERM WHALE (FOLDS IN, LUNGS FLAT, ON PURPOSE) - 13.5 F X-RAY: YOU (STIFF RIBS, CRACK) -
14.4 G near the surface: gauge ~40 M vs WHALE 1000 M, COUGH, BLOOD - 17.3 H at the surface GULP, flips and dives = frame 0.
CTA 10.55; CommentAsk "Would you still dive?" 14.55-17.2. 1156 frames (19.27 s; the frame before the last on boil wobble 0).
`check-loop.mjs`: seamless loop (0), hook OK (19.2), hidden cut (5.7).
Thumbnails: the squeeze - him upright, squashed narrow, hands on his head, pressure arrows, the whale beside: "CRUSHED / 1 KM DOWN".
