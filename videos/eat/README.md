# What if you could eat like these animals?

The user, 2026-12-06: "next idea". The seventh LADDER (speed 29K, breath 14K, flea 8.9K, regrow 8.3K, lifespan 6.6K, fly-high 2.5K;
the single powers since sit around 1.3-6.7K): one question, three animals, one counter, the top rung hits his body.
Cadence: the last uploads are sonar (ears), moose (ribs, head) and monkey tail (rear) - eating / the stomach is new to the channel;
panda, blue whale (as an eater) and shrew are new (the blue-whale Short was about size).

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: eat as much as you want and never get fat (every kid's wish; the comment bubble asks "what if you could eat like a shrew??").
2. BACKFIRE: the top rung - the shrew eats about half its weight a day and still stays tiny, because it burns food so fast that a
   few hours without food starve it. For you: one night's sleep would be too long (inference, voiced "you'd"). It hits the very thing
   you wanted (eating lots) and your body (STARVING in bed, stomach growling, close-up).
3. ICON: panda and blue whale every kid knows; the shrew is the weak check (shown as "a tiny mouse-like shrew"), like the tiger
   beetle and flatworm tops of the speed (29K) and regrow ladders.
4. FEEL IT NOW: your stomach / being hungry.
5. SHOW IT: frame 0 = both chomping bamboo, big, CRUNCH; the backfire (EMPTY battery, STARVING close-up) lands at ~75-87 % (ladder).
6. NUMBER: one counter - 14 HOURS -> 16,000 KG -> 35 KG (FOR YOU), the rungs ranked under it.

Candidates screened the same session: eat ladder (PICKED); flying-squirrel glide (crash landing at car speed - "it doesn't work"
plus falls again); swim-speed ladder (fish speed numbers unreliable, cavitation pain only in press); bite-force ladder (the shark /
orca "one set of teeth" catch a third time); fly-fast ladder (peregrine g-forces only modelled, the fly-high ladder was the weakest);
mongoose venom immunity (no hurt); eagle eyes (the owl's catch). Comments: yt-dlp hit YouTube's sign-in check (not bypassed), so the
comment bubble is made up (@snack_doodle, 2.9K).

## Facts (verified 2026-12-06 from search summaries; article sites are blocked here)
- Panda: up to 14 hours a day eating, about 12-15 kg of bamboo leaves and stems (phys.org summary of Zhang et al. 2015; San Diego Zoo
  fact sheet; Smithsonian: 12-14 hours).
- Blue whale: an adult eastern North Pacific blue whale eats about 16 metric tonnes of krill a day in its feeding season (Savoca et al.
  2021, Nature; Smithsonian release). Voice: "sixteen tonnes of krill in one day".
- Shrew: common shrews ate 45-77 % of their body weight a day in a captive study (Acta Theriologica; popular sources say 80-90 %) -
  voice: "half its weight"; for a 70 kg person 35 kg. They starve if they find no food for a few hours (Max Planck Institute of Animal
  Behavior release, 2-3 h; Gebczynski 1971 starvation trials of 2-4 h) - voice: "a few hours", no number. Description extra: shrews
  shrink their skulls and brains in winter (Dehnel's phenomenon, Max Planck).
- "One night's sleep, and you'd starve too" is the inference for a person with a shrew's burn rate.

## Script (57 words)
"Eat like a panda, and you'd chew bamboo fourteen hours a day. Like a blue whale, sixteen tonnes of krill in one day. But a tiny shrew
eats half its weight, every day. For you, thirty-five kilos. And it burns it so fast, a few hours without food, and it starves. One
night's sleep, and you'd starve too. So he's back to the panda."
Voice: James, eleven_v4, one take (26.48 s, 329 credits; word times from the generation) -> `scripts/vsplice.py` (line 1 at 1.24,
the rest 1.12-1.2) -> `public/eat/vo/tight.mp3` (20.86 s), first word 0.11 s (`check-hook.py`: hook OK); `refine_words.py
4,8,4,7,8,2,2,2,6,5,3,3,4,1,5`.

## Build
Scene `src/Eat.tsx`, rig `src/rig.tsx` (from videos/breath). New pieces: a front-view sitting `Panda` that chomps a bamboo `Piece`,
`Stalk` (bamboo with leaves), a bamboo forest, a side-view `BlueWhale` lunge feeding (the lower jaw drops, the throat pouch balloons
with grooves), krill that stream into its mouth, the guy's ballooned belly + burp bubbles, a side-view `Shrew` (pink snout, whiskers,
running legs, X-ray mode), a forest floor with leaf litter and a mossy `Log`, a dashed ghost shrew that fills halfway with bugs, a
food `Heap` (burgers, pizza, apples) on a bathroom `Scale`, `ShrewXRay` (a furnace in its belly, food drops in, an ENERGY `Battery`
drains), a night `Bedroom` (moon window, a spinning clock), a bed with a blanket, a synthesized stomach growl (`scripts/sfx_growl.py`
-> `growl.wav`, added to the kit).
Shots: 0 s the forest - both chomp (CRUNCH on frame 0, the bite cycle shuts exactly on the loop), HOURS 0 -> 14 at 3.04 (ALL DAY), his
jaw tires; 3.45 bubble wipe -> the ocean: the whale lunges, KG 0 -> 16,000, 5.32 GULP (his belly balloons), 6.66 16 TONNES, 6.95 BURP +
laugh; 7.30 cut: the tiny shrew on a log (TINY), the ghost shrew fills to HALF ITS WEIGHT; 10.40 pull back: he shovels a heap of food on
a scale, 35 KG at 11.83; 12.60 cut: the shrew zips about gobbling bugs (NONSTOP, laugh); 13.0 X-RAY: SHREW, BURNS IT FAST, the energy
drains (A FEW HOURS), 16.21 EMPTY; 16.90 night: he sleeps, the clock spins, ASLEEP battery drains; 18.22 close-up: growl, STARVING;
18.95 he bolts upright; 19.40 leaf wipe back to the panda = frame 0.
CTA 13.05-15.65; CommentAsk "Could you eat all day?" from 19.45. DURATION 21.15 s (1269 frames, so the frame before the last has the
same boil phase as frame 0). `node scripts/check-loop.mjs Eat` = seamless loop, hook OK (13.8), hidden cut (2.1).
Render: `node scripts/render.mjs Eat work/eat-raw.mp4 1` (13.3 min on CPU), sound from the composition's SoundLayer (voice + cues).
Final: 1080x1920, 60 fps, 21.15 s (1269 frames), -22.0 LUFS, peak -6.1 dBFS. Pop scan: 80 flags, all on the wipes, the cuts, the
chomp mouth swaps, the sticker pops, the counter bumps and the close-up / bolt-upright moves.
