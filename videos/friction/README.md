# What if friction disappeared for 5 seconds?

The user, 2026-12-08: "we need a new niche that more people are gonna watch" -> "test that". First test of the wider
"What if...?" niche (your body + the world; research/2026-12-08-findings.md): small animated channels get 1-9M views with
"What if X disappeared for 5 seconds", "super speed in real life", "what if every mosquito disappeared". Compare its swipe % and
average % viewed with the animal powers before switching the niche for good.

## Premise screen (adapted for the wider niche)
1. WISH / PULL: not a wish - the "X disappeared for 5 seconds" format (2.8M, 1.5M for skeleton / oxygen on a 47K channel).
2. BACKFIRE on your body: you can't take one step - his feet shoot out into the splits by ~3.7 s.
3. ICON: everyone knows friction from school and from slipping on ice.
4. FEEL IT NOW: your feet on the floor, your hand holding the phone.
5. SHOW IT: frame 0 = him scrabbling on the spot, close-up of the splits at 3.7 s.
6. NUMBER: 5 seconds (a live stopwatch running down to 0.1).

## Facts (verified 2026-12-08, textbook physics)
- Walking: your foot pushes back on the ground; static friction from the ground pushes you forward. Without it the foot just slides.
- Gripping: holding something relies on friction between skin and object; squeezed with no friction, it squirts out.
- Nails hold by friction between the shank and the wood fibres (withdrawal resistance).
- The sneeze ending is cartoon action, not a claim.

## Script (58 words)
"If friction vanished for five seconds, you couldn't take a single step. Walking is your foot pushing the floor back, and friction
pushing you forward. Without it, your feet just slide. Grab something, and it shoots out of your hand. Even nails only stay in
because of friction. So he stands perfectly still and waits. Then he sneezes."
Voice: James, eleven_v4, one take (24.8 s, 334 credits; flow DFL1dAiQre5ddFOwR2D4). `scripts/tighten.py --tempo 1.12` ->
`public/friction/vo/tight.mp3` (19.9 s), first word 0.13 s; word times in `src/data/words.json`.

## Build
All in code (`src/Fric.tsx`, guy from `src/rig.tsx`). Loop: the sneeze sends him back into the scrabble = frame 0; the scrabble
holds its pose on the frame before the last (hidden cut 1.2).
