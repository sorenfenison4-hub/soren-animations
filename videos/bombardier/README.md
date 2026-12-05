# What if you could blast like a bombardier beetle?

The user, 2026-12-05: "next idea". Animal-powers series, shark formula (single power, backfire on his body by ~3 s), no captions,
loops without an ending (the last shot returns to the frame-0 picture under the last line).
Cadence: the last uploads are Fool's Mate (chess one-off), trunk (nose, breath), sea slug (head) and bear (legs, made, not up yet).
The body part (rear end / skin), the beetle-vs-toad set and the power (a weapon you fire) are new within 3 uploads.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: a blast power you fire at anyone who bugs you (a dragon's breath, a fire blast) - a power you DO, not armour.
2. BACKFIRE: the spray is as hot as boiling water and it comes out of the back end; the beetle fires it in tiny pops from a
   reaction chamber with stiff armoured walls - you have none, so the first shot burns your own butt.
3. ICON: a beetle that shoots boiling spray (famous in kids' nature shows); the toad is the co-star everyone knows.
4. FEEL IT NOW: you are sitting on it.
5. SHOW IT: frame 0 = him blasting a steaming jet at a toad beside a smug beetle blasting too; ~2.6 s close-up: steam pours out
   of his pants, SIZZLE, he jumps holding his butt.
6. NUMBER: 500 pops a second (a live counter on the beetle's X-ray) + 100 C (a thermometer).
Risk: ICON is the weaker check (the beetle is not as famous as an owl / shark) and the catch leans on an inference (no armour ->
burn). The wish is new for the channel (a weapon you fire). Compare with the shark, the spider (the silk from the rear end, 7.2K)
and the spiny mouse.

Other candidates screened: bite-force ladder (teeth a 4th time, human tooth-fracture numbers unclear); cold ladder (right after the
bear's winter); strength ladder (the top rung repeats the dung beetle's spine); dive ladder (breath ladder + trunk just went up);
snail eye regrowth (weak wish, "it doesn't work"); monkey tail (still no verified catch); hummingbird hover (next to the rejected
heart idea - skipped). Comments: yt-dlp read 2 of the 6 newest (0 comments each); the comment bubble is made up (@boom_doodle).
Live counts 2026-12-05: axolotl 36K, orca 18K, breath 14K, regrow 8.3K, spider 7.2K, spiny mouse 6.2K, trunk 4.1K, porcupine 3.6K,
racehorse 2.8K, sea slug 2.7K, fly-high 2.5K, Fool's Mate 1.6K (a day old); 171 subscribers.

## Facts (verified 2026-12-05)
- Aneshansley, Eisner et al. 1969, Science 165: 61-63 ("Biochemistry at 100 C"): the spray comes out at about 100 C, from glands at
  the tip of the abdomen (the back end); the beetle can swivel the tip to aim.
- Dean et al. 1990, Science 248: 1219-1221: the spray is pulsed, about 500 pulses a second. Arndt et al. 2015, Science 348: 563-567
  (X-ray video): 368-735 pulses a second; the reaction chamber has stiff, reinforced cuticle walls, and the pulsing may let the
  walls cool between pops (the authors' suggestion - voiced only as "armoured chamber").
- Sugiura & Sato 2018, Biology Letters 14: 20170647: toads that swallowed bombardier beetles threw up 43 % of them 12-107 min later,
  and the thrown-up beetles were alive - voiced as "often".
- Not a study fact: that the spray would burn a person's rear - an inference from 100 C on unprotected skin (said as "would").

## Script (61 words)
"Blast boiling spray like a bombardier beetle, and the first shot would burn your own butt. It's as hot as boiling water, and it comes
out the back end. The beetle fires five hundred tiny pops a second, from an armoured chamber. You'd have no armour. Toads that swallow
one often throw it back up... alive. But he still tries one more shot."
Voice: James, eleven_v4, one take (23.9 s, 339 credits) -> `scripts/vsplice.py` (line 1 at 1.25 / 1.22, then 1.14 / 1.12 / 1.1, the last
1.06) -> `public/bomb/vo/tight.mp3` (18.8 s), first word 0.13 s (hook OK). Word times straight from the generation's alignment.

## Build
Scene `src/Bomb.tsx` (rig `src/rig.tsx` from videos/trunk). All in code: the beetle (orange head + legs, blue shell with yellow spots,
a swivelling abdomen tip), the toad (moods, tongue, puffing throat, belly flash, green when sick), a jet of racing puffs + steam, a
tree stump, a tin bucket of ice water, an ant. New sound: `scripts/sfx_blast.py` -> blast.wav / blast_short.wav (a crack, a popping
train, steam hiss).
Shots: 0 A frame 0 he leans forward and blasts the toad, the beetle fires from its stump (BLAST) - 2.8 B close-up, the red-hot glow,
SIZZLE 3.52 + kettle whistle, he jumps holding his butt (OUCH) - 4.45 C the beetle: thermometer 0 -> 100 C (BOILING), an ant climbs the
stump, the tip swivels forward and blasts it off (BACK END + laugh) - 7.7 D X-ray of the beetle: reservoir, valve, armoured chamber,
pops, POPS A SECOND 0 -> 500, ARMOUR - 11.95 E he sits in a bucket of ice water, steaming (NO ARMOUR) - 13.25 F the toad's tongue
grabs the beetle over his head (GULP), POP POP inside, BLEH, the beetle flies back to its stump (ALIVE + laugh) - 16.75 G he climbs out,
leans in and fires again = frame 0 (ONE MORE). CTA 11.95; CommentAsk "Would you risk the first shot?" 14.75-16.67. 1141 frames.
`check-loop.mjs`: seamless loop, hook OK (15.6), hidden cut (7.2). Note: a Layer zoom above ~4x renders blank frames - keep k <= 3.9.
Thumbnails: the burn - steam, the red glow, his shocked face, the smug beetle: "100 °C / BUTT".
