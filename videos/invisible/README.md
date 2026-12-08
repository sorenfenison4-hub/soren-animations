# What if you turned invisible?

Second test of the wider "What if...?" niche (research/2026-12-08-findings.md), made the same day as videos/friction (the user:
"make as many of those videos you can before 10am").

## Premise screen
1. WISH: invisibility - a top superpower wish.
2. BACKFIRE on your body: you'd be blind - the very thing you wanted it for (sneaking around) fails, and he smacks into the fridge.
3. ICON: everyone knows the invisible man.
4. FEEL IT NOW: your eyes, reading this.
5. SHOW IT: frame 0 = the see-through guy floating a cookie out of the jar; 2.6 s face-first into the fridge (BONK, BLIND).
6. NUMBER: LIGHT THROUGH 100% / LIGHT CAUGHT 0%.

## Facts (verified 2026-12-08, textbook optics)
- An object is invisible only if light passes through it unchanged (not absorbed, reflected or bent).
- Seeing means light is absorbed by the light-sensitive cells of the retina (rod and cone photopigments); light that passes
  straight through is not detected. So a fully invisible eye would detect nothing - a point made since H. G. Wells.
- The fridge, chair and cookie jar are cartoon action, not claims.

## Script (51 words)
"Turn invisible, and you'd go completely blind. Invisible means light passes straight through you. But to see anything, your eyes
have to catch light. If it all goes through, they catch none of it. So he can sneak into the kitchen. He just can't see it. He finds
the cookies by feel."
Voice: James, eleven_v4, one take (18.9 s, 282 credits; flow b8xLJLpy2uwJ3q8deZQH). `scripts/tighten.py --tempo 1.08` -> 15.8 s,
first word 0.16 s.

## Build
All in code (`src/Inv.tsx`): the ghost guy is the rig at 34 % opacity with a pale blue body and sparkles. Loop: he finds the jar by
feel and lifts the cookie = frame 0 (hidden cut 1.4).
