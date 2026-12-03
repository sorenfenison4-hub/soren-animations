# What if you could grow a new body like a sea slug?

The user, 2026-12-03 (second session): "next idea". Animal-powers series, shark formula (single power, backfire on his body), no
captions, loops without an ending (the last shot returns to the frame-0 picture under the last line).
Cadence: the last uploads are bear (legs, muscles), spiny mouse (skin, healing) and the breath ladder. The head / neck and the sea slug
are new. Regrowth is the channel's best theme (axolotl 35K, starfish 27K, lizard 15K) - two uploads after the spiny mouse's healing,
with a new body part and a new animal.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: a brand-new body whenever yours is hurt or worn out (the regrowth wish, the channel's #1 theme).
2. BACKFIRE: first you have to pop your own head off - for about three weeks you are just a head, and your old body wanders off
   without one. Shown on his body: he twists his head off in close-up (POP 3.12 s).
3. ICON: weak - a 6-year-old knows a slug, not Elysia (like the spiny mouse and the tardigrade). The trick itself is the picture.
4. FEEL IT NOW: your head / neck.
5. SHOW IT: frame 0 = him flexing the shiny new body beside his headless old one; the head POPs off in a close-up at 3.1 s.
6. NUMBER: DAY 0 -> 7 (a new heart) -> 22 (a whole new body).

Other candidates screened: electric eel (still no study on self-shock - searched again, the question is open); godwit nonstop flight
(the guts really shrink before the 11-day flight, Piersma & Gill 1998 / 2021 - but a weak icon and wish); eagle eyes (the owl's catch);
dog's nose (no body hurt); pistol shrimp snap (no verified hurt); chameleon tongue (no hurt); fly-far ladder (the fly-high ladder was the
weakest, 2.4K). Comments: vidIQ out of credits until 12-06; the comment bubble is made up (@sluggo_doodle).

## Facts (verified 2026-12-03)
- Mitoh & Yusa 2021, Current Biology: Elysia marginata and E. atroviridis shed most of the body, heart included, and regrow it from the
  head (coverage: Science News, CBC, NPR, EurekAlert, Scientific American). The head moves and feeds within hours; the heart starts
  regrowing by about day 7; regeneration complete by about day 22 (about a third of the young slugs regrew within ~20 days).
  The shed bodies never grow a new head; they keep moving (the heart beats) for days to months. Possibly to get rid of parasites.
  Voice: "In about a week, it grows a new heart. In three weeks, a whole new body. The old one keeps moving for days, but never grows
  a head."
- Not used: the photosynthesis idea (how the head survives) - only a hypothesis.

## Script (59 words)
"Grow a new body like a sea slug, and first you'd have to pop your own head off. The sea slug really does it, and the head crawls away.
In about a week, it grows a new heart. In three weeks, a whole new body. The old one keeps moving for days, but never grows a head. So
now he has a spare."
Voice: James, eleven_v4, one take (20.3 s, 289 credits) -> `scripts/vsplice.py` (line 1 at 1.2, then 1.14 / 1.12, the last 1.06) ->
`public/seaslug/vo/tight.mp3` (16.4 s), first word 0.12 s (hook OK); refined with `scripts/refine_words.py 8,10,6,5,4,5,3,4,7,5,2,4`.

## Build
Scene `src/SeaSlug.tsx`; rig `src/rig.tsx` (from videos/spinymouse, plus `noHead` = a pink neck stump, `bodyK` = a body growing out of
the head, `hipForK`, `body` colour, `shine`, and `HeadOnly`); `src/slug.tsx` = the sea slug (ruffled leaf body, rolled ear tentacles,
`headOff` / `headDx` = the head lets go and crawls away). Set: notebook sky, a sea band, sand, shells, a rock.
Shots: 0 A frame 0, the flex (NEW BODY) - 2.05 B grab, twist, POP, the head lands (HEAD: OFF) - 4.3 C the slug (REALLY, POP, CRAWLS OFF)
- 7.35 D his head grows a body (DAY 0 -> 7, NEW HEART, DAY 22, NEW BODY) - 11.55 E the old body walks into a rock (BONK), a beach ball on
its neck rolls off (NO HEAD) - 14.95 G the old body shuffles back in, he waves, flexes = frame 0 (SPARE). CTA 9.2; CommentAsk
"Would you pop yours off?" 12.2-14.87. The last shot runs its idle wobble on the opening clock, and the length (999 frames) puts the
frame before the last on boil frame 0: `check-loop.mjs` seamless loop, hook OK, hidden cut (5.8).
Thumbnails: the POP - his head in the air over his headless body, the smug slug: "HEAD / FIRST".
