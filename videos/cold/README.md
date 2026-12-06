# What if you could survive the cold like these animals?

The user, 2026-12-06: "next idea". The seventh LADDER (speed 29K, breath 14K, flea 8.9K, regrow 8.3K, lifespan 6.6K, fly-high 2.5K):
one question, three animals, one number falling, the top rung hits his body. Animal-powers series, no captions.
Cadence: the last uploads are then sonar (ears), moose (ribs, head) and monkey tail (rear) - a ladder is allowed (the breath ladder is
7+ back); cold was last in the polar bear (heat stroke - a different catch) and the bear (hibernation, 6 back). Penguin, Arctic ground
squirrel and wood frog are new to the channel.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: never feel the cold - stand in a blizzard in a T-shirt, be frozen and come back (Captain America). Polar bear "never be
   cold" got 7.9K as a single. The comment bubble asks it as "what if you could survive the cold like a frog??".
2. BACKFIRE: the top rung - a wood frog freezes solid (more than half its body water turns to ice, no heartbeat, no breath for weeks)
   and lives, because it floods its cells with sugar so the ice stays between them. Your cells can't: the ice would grow inside them
   and burst them (frostbite). It breaks the very wish and hits your body.
3. ICON: a penguin, a squirrel and a frog - every kid can name them; penguins huddling in a blizzard and a frog frozen like an ice
   cube are the tricks.
4. FEEL IT NOW: your body temperature / your fingers (frostbite starts there).
5. SHOW IT: frame 0 = rung 1 mid-action, big: a snow clump WHUMPs into his chest in a blizzard and he grins among emperor penguins.
   The backfire (his cells bursting in an ice block) lands at about 80 %, on purpose (ladder format).
6. NUMBER: one live counter - −40 °C outside (penguin) -> his body −2.9 °C (squirrel) -> FROZEN SOLID (frog), the rungs ranked under it.

Candidates screened the same session (the strongest wish that passed all six was kept):
- cold ladder penguin -> ground squirrel -> wood frog (PICKED).
- arctic fox "doesn't shiver until −70 / −40 °C" (dropped as a rung: the old Scholander number is disputed, newer data say −7 °C).
- eagle eyes (the owl's catch again), cheetah (no body backfire), gorilla / chimp strength (no body hurt), mantis shrimp eyes ("it
  doesn't work", not a hurt), lobster "never age" (the crab's molting catch again), shrink ladder (weak icon for the top rung, the
  shrew), dive ladder (after breath and trunk).
Live comments (vidIQ, 5 credits): no animal suggestions. On the chess Short a viewer says the board is set up wrong ("a1 is supposed
to be black") - told the user.

## Facts (verified 2026-12-06 from search summaries of the papers and official pages)
- Emperor penguin: winter colonies face winds that push temperatures to about −40 °C; the birds huddle and spend most of the time in
  or around the huddle (Gilbert et al. 2006, Physiol Behav; J Exp Biol summary). Voice: "you'd stand in minus forty".
- Arctic ground squirrel: in hibernation its core body temperature falls as low as −2.9 °C without freezing - supercooling, no
  antifreeze in the blood (Barnes 1989, Science 244: 1593). Voice: "your body drops below freezing, and doesn't freeze".
- Wood frog: more than half of its body water freezes; no breathing, no heartbeat, no measurable brain activity for weeks to months
  (California Academy of Sciences; Costanzo et al.: 2-month freezing bouts; Alaskan frogs survive at least −16 °C); the liver floods
  the body with glucose, which packs into the cells and keeps them from shrinking and dying (Storey; Larson et al. 2014, J Exp Biol).
  Voice: "freezes solid. Its heart stops for weeks. Sugar keeps the ice out of its cells."
- People: in frostbite ice crystals form in the tissue; fast freezing forms ice inside the cells, which ruptures them (frostbite
  reviews, StatPearls). Voice: "In yours, ice would grow inside and burst them" (an inference for a whole frozen body, voiced as "would").
- Safety (description): frostbite and hypothermia are emergencies - cover skin in hard cold and warm up slowly.

## Script (58 words)
"Survive the cold like a penguin, and you'd stand in minus forty. Like an Arctic ground squirrel, your body drops below freezing, and
doesn't freeze. But a wood frog freezes solid. Its heart stops for weeks. Sugar keeps the ice out of its cells. In yours, ice would
grow inside and burst them. So he's back with the penguins."
Voice: James, eleven_v4, one take (23.36 s, 324 credits) -> `scripts/vsplice.py` (line 1 at 1.22, then 1.15 / 1.14 / 1.12 / 1.1, the
end 1.06) -> `public/cold/vo/tight.mp3` (18.42 s), first word 0.13 s (hook OK); word times from the take's alignment, refined per chunk
(`scripts/refine_words.py 6,6,5,5,3,6,5,8,2,5,2,1,5`).

## Build
Scene `src/Cold.tsx`; the guy rig `src/rig.tsx` (from videos/sonar). New pieces, all code: a front-view `Penguin` (emperor: yellow ear
patches, pale chest, beak with an orange stripe, flapping flippers, moods smug / happy / sleep / shock), a curled `Squirrel` (tail
wrapped over, one eye that opens smug, frost), a side-view `Frog` (wood frog with the dark eye mask; `fz` freezes it to pale blue with a
frost glaze and frosted eyes), `IceBlock` (cracks), a blizzard set (ice ridges, sideways snow, streaks), a burrow cross-section (frozen
soil, tundra snow, tunnel, grass nest), a winter forest floor (trunks, a leaf hollow in the snow), `SnowWipe` (a falling curtain of snow
between places), the COLD counter with ranked rungs (−12 -> −40 °C, BODY 37 -> −2.9 °C, FROZEN SOLID / FOR WEEKS), `HeartBox` (beating
heart and trace -> flat, STOPPED) and `CellXRay` (frog: sugar cubes fill the cells, ice crystals grow only between them; you: the ice
grows inside, the cells swell and burst).
Shots: 0 s the blizzard - the snow clump WHUMPs into his chest, he grins beside a smug emperor penguin (comment bubble, @snowday_doodle,
2.9K), NOT COLD, −40 °C on "forty"; 1.95 the huddle squeezes him (SQUISH), 2.86 he POPs out of the top (laugh); 3.30 snow wipe -> the
burrow: asleep beside the curled squirrel, his snore bubble freezes and drops (CLINK), BODY 37 -> −2.9 °C, BELOW FREEZING, 7.28 the
squirrel opens one smug eye, NOT FROZEN; 7.60 snow wipe -> the forest floor: the wood frog freezes solid (SOLID), he knocks on it (TINK
TINK), HEART -> STOPPED, FOR WEEKS; 11.36 X-RAY: WOOD FROG (SUGAR, ICE STAYS OUT); 13.46 him frozen in an ice block beside the thawed
frog, YOUR CELLS: the ice grows inside, 15.71 BURST, the block cracks, the frog hops onto it (laugh); 16.45 snow wipe back to the
blizzard, thumbs up on "back", the clump flies in = frame 0.
CTA 13.6-16.2; CommentAsk "Could you take minus forty?" from 16.58.
`node scripts/check-loop.mjs Cold`: seamless loop, frame 0 vs 0.5 s 19.45 (opening moves), hidden cut 6.36.
Pop scan: 60 flags, all on the snow wipes, the two cuts, sticker / panel pops, SOLID, BURST, the frog hop and the bubble / counter coming back for the loop.
Render: `node scripts/render.mjs Cold work/cold-raw.mp4 1` (11.2 min on CPU), sound mixed in the composition. Final: 1080x1920, 60 fps, 18.78 s (1127 frames), -21.0 LUFS, true peak -4.2 dBFS.
