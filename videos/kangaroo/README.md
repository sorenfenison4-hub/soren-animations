# What if you had a kangaroo's legs?

The user, 2026-12-08: "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s), no captions,
loops without an ending. Cadence: the uploads before it are cold (cells), frog claws (hands) and eat (stomach) - legs and the kangaroo
are new within 3 uploads (the kangaroo was the flea ladder's first rung on 2026-11-20, long ago). Channel comments (vidIQ, 5 credits):
no animal requests; one viewer asks why the whale in the eat ladder eats backwards.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: super jumping - clear a car in one hop, and go faster without getting tired (the jump wish; flea ladder 8.9K).
2. BACKFIRE: the jump comes from springy heel tendons, and a kangaroo already stretches them past half their breaking point on a
   fast hop - the very spring you wanted would snap on you (heel / Achilles; voiced as "would / could").
3. ICON: kangaroo - every kid knows it, its famous trick is the hop.
4. FEEL IT NOW: the cord above your heel (stand on your toes).
5. SHOW IT: frame 0 = him mid-air over a red car on kangaroo legs, a smug kangaroo hopping beside him; ~2.6 s close-up on the landing:
   SNAP, his heel gives, eyes pop.
6. NUMBER: hopping faster costs it no extra energy (SPEED up, ENERGY flat counter) and "over half its breaking point" (a meter).

Other candidates screened: cheetah (still no verified body backfire - chases average 38 s, low energy cost); eagle / tarsier eyes (the
owl's catch); spider jump on blood pressure (weak picture); water strider / basilisk (only "it doesn't work"); naked mole rat "no pain"
(it only ignores acid and chili burn); elephant 2-hour sleep (no verified hurt). Kangaroo legs failed before on "no body hurt" - the
tendon safety-factor studies fix that.

## Facts (verified 2026-12-08)
- Dawson & Taylor 1973, Nature 246: 313-314: in red kangaroos on a treadmill the energy cost of hopping did not rise as speed went up
  (about 6.5 to 22 km/h) - "hopping faster costs it no extra energy" - because the leg tendons store and return energy like springs.
- Bennett & Taylor 1995, Nature 378: 56-59 ("...the benefits of being big"): kangaroo tendon stress rises with size; the elastic
  savings are traded against a lower safety factor. McGowan, Skinner & Biewener 2008 (J Anat): the gastrocnemius (heel) tendon has the
  lowest safety factor, under 2; Snelling et al. 2017: western grey kangaroos of 5.8-70.5 kg all hop with heel-tendon safety factors
  below two -> a hop pulls the tendon past half the force that would break it. Thornton et al. 2024 (eLife): the stress grows at high
  hopping speed and may limit large kangaroos through the risk of tendon rupture.
- "Yours would snap" is the inference for a person hopping like that on his own heel tendons (voiced as "would / could").
- Hop length / height numbers are popular-press only (6 m in Bennett 1987 vs 9-12.8 m elsewhere) - not voiced; the car is only a picture.

## Script (60 words)
"Get a kangaroo's legs, and one hop over a car could snap your heel. Its legs run on springs: the tendons above its heels. Each
landing stretches them, and they fling it forward, so hopping faster costs it no extra energy. But a fast hop pulls them past half
their breaking point. Yours would snap. And the kangaroo makes it look easy."
Voice: James, eleven_v4, one take (22.96 s, 334 credits; ElevenLabs flow BQ2WzFcuqLuqIZrf57hK), `public/kangaroo/vo/take.mp3`, word
times `public/kangaroo/vo/words-take.json`. Tightened with `scripts/vsplice.py` (line 1 at 1.24, then 1.14 / 1.12, the end 1.08 / 1.06)
-> `public/kangaroo/vo/tight.mp3` (18.8 s), first word 0.11 s (hook OK); word times in `src/data/words.json`.

## Build
Scene `src/Kangaroo.tsx` (rig `src/rig.tsx` from videos/frogclaws, + `noLegs`). All in code: an outback road (far red rock, bushes,
road, red dirt), a red `Car` (headlight eyes when he flies over), his `KLegs` (front-view kangaroo legs: fat thighs, long feet, heel
crack, bandage, crutches), a side-view `Roo` (hop poses via `hopPose`, moods, a shin spring that turns red with stress), `RooXray`
(leg bones + calf + the heel tendon as a spring, a breaking-point meter with a 1/2 line), `HeelXray` (his thin heel cord stretches and
snaps), `EnergyBar`.
Shots: 0 A frame 0 he is at the top of a hop over the car (hang time at the apex), the smug kangaroo hopping beside (BOING) - 1.5 B
close-up: he hops again, lands, SNAP at 3.0 (crack, flop, eyes pop, he crumples, OUCH, the kangaroo laughs) - 3.85 C X-RAY: KANGAROO
LEG (SPRINGS, HEEL TENDON) - 7.0 D the kangaroo hops in place, the spring STRETCHes on landing and FLINGs it up - 10.0 E it zooms back
and forth: SPEED 10 -> 22 KM/H, ENERGY flat, NO EXTRA; its WHOOSH spins him round on his crutches (dizzy, laugh) - 12.55 F X-ray
closer: FAST HOP, meter past 1/2, OVER HALF - 15.62 G X-RAY: YOUR HEEL, the cord SNAPs - 16.9 H back at the car, the kangaroo's easy
hop (EASY), both take off = frame 0. CTA 10.25; CommentAsk "Would you still hop?" 15.75-18.15. 1156 frames (19.27 s).
`check-loop.mjs`: seamless loop, hook OK (41.4), hidden cut (3.9). Thumbnails: the snap - cracked heel, eyes popping, the kangaroo
laughing: "ONE HOP / SNAP".
