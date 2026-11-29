# What if you could regrow limbs like an axolotl?

The user, 2026-11-29: "next idea". Shark formula (the backfire hits his body by ~3 s), animal-powers series, no captions.
It answers the one real animal request in the comments ("now grow it like a axolotl", under the lizard Short) - the user can
reply to that comment with this video. Regrowth is the channel's strongest theme so far (starfish 26K, lizard 15K).
Cadence: the last three uploads are fly-high (wings / breath, made 11-28), cat landing (chin) and crab (claws / arms): arms are
3 uploads after the crab. Regrowth was last in the starfish (14 uploads back); the crocodile was a side gag in the piranha (5
back); the axolotl is new as a co-star (the old eel / axolotl video was about 40 uploads back). The fly-high ladder was the last
upload, so this is a single power, not a ladder.

## Premise screen (CLAUDE.md, Growth) - written before the art
1. WISH: regrow anything you lose - "regrow body parts" is one of the classic superpower wishes, and the axolotl is the animal
   that does it best (legs, tail, spinal cord, parts of its heart and brain). The comment bubble asks it as "what if you could
   regrow like an axolotl??".
2. BACKFIRE: the regrowth itself runs out. When scientists cut the same axolotl leg off five times, many stopped growing back and
   healed over with a scar - so the power you wanted for never losing an arm is how you lose one for good. It hits his own body
   (a scarred stump where his arm should grow).
3. ICON: the axolotl - pink, smiling, frilly gills (a favourite of kids: plushies, games); its famous trick is growing a leg back.
4. FEEL IT NOW: your arm and the hand holding your phone.
5. SHOW IT: frame 0 = a crocodile chomps his arm off (CHOMP on frame 0) and a new one shoots out of the stump while he grins
   beside a smug axolotl; the croc keeps biting, faster and faster, each new arm comes back smaller (BITES 1 -> 5); the fifth time
   nothing grows - close-up ~2.4 s: his face and a scarred stump (FOR GOOD).
6. NUMBER: about 6 WEEKS for a whole new leg (DAYS 0 -> 42); the same leg cut 5 TIMES (a row of five regrowths, each worse).

Candidates screened the same day (2026-11-29):
- axolotl "regrow anything" (picked) - the viewer request, a top wish and a backfire on your own body you can show at frame 0;
- breath-hold ladder (hippo 5 min -> sperm whale 90 min -> Cuvier's beaked whale 3 h 42 min) - still no clean body backfire for the
  top rung, and a ladder right after the fly-high ladder;
- porcupine quills (falling porcupines stab themselves) - the armour wish again, and falls 2 uploads after the cat;
- spider webs - the silk comes out of your rear end: funny, no hurt;
- kangaroo kick - no verified hurt;
- chameleon tongue (grab anything across the room) - no verified hurt;
- electric eel "shoot lightning" - no study shows eels shock themselves;
- frigatebird "never sleep" (10-second naps in flight) - no hurt, weak icon.
Live comments: yt-dlp hit YouTube's sign-in check on the 8 newest Shorts again (not bypassed); vidIQ has 3 credits (calls cost 5+),
so the comment bubble is made up (cartoon handle) - its wording follows the real request.

## Facts (verified 2026-11-29; article sites are blocked here, so from search summaries of the papers and the
## Ambystoma Genetic Stock Center (University of Kentucky) pages)
- Axolotls regrow a lost leg with bone, cartilage, nerves, blood vessels and skin, without a scar (MBL; AGSC "What tissues can
  salamanders regenerate?"), and also parts of the heart, the spinal cord, the retina and parts of the brain (MBL; NIGMS lists
  brain, heart, jaws, limbs, lungs, ovaries, spinal cord, skin and tail). The shoulder girdle is an exception (AGSC) - so the
  croc bites the upper arm, never at the shoulder.
- A juvenile axolotl regenerates a limb in about 40-50 days; older animals take longer, and the ability declines with age (AGSC,
  "How long does it take for a salamander to regenerate a limb?") -> "can grow back a whole leg ... in about six weeks".
- Bryant, Sousounis, Payzin-Dogru, Bryant & Whited 2017, npj Regenerative Medicine 2: 30, "Identification of regenerative
  roadblocks via repeat deployment of limb regeneration in axolotls": both forelimbs of sibling axolotls were amputated in the
  same plane, allowed to regrow (at least about nine weeks), and amputated again, up to 5 rounds. "Repeated limb amputation
  severely compromised axolotls' ability to initiate limb regeneration"; a cumulative plot follows the loss of the ability to
  regenerate beyond the plane of amputation; the limbs that failed showed fibrosis - extensive scar tissue (collagen) at the
  cut. The decline was milder when each cut was moved further down the limb. The thesis behind it: limb regeneration "cannot
  be redeployed indefinitely". A review (Payzin-Dogru & Whited, Advancements to the axolotl model for regeneration and aging)
  sums it up as regenerative capacity diminishing in almost half of the animals after repeated same-plane amputation.
- Not used: the exact share per round ("only 25 % regrew digits after five amputations" appears in a secondary write-up and in
  a truncated snippet - not confirmed against the paper), and a "60 %" from a blog post about a talk. A separate lineage-tracing
  study found the new limbs as faithful as ever after a few rounds (with the plane not held fixed) - so the voice says "many
  stopped", never "all" or "after exactly five".

## Script (54 words)
"Regrow like an axolotl, and you could still lose your arm for good. An axolotl can grow back a whole leg, bones and all, in
about six weeks. But scientists cut the same leg off five times. Many stopped growing back. Just a scar. So now he hides his last
arm from the crocodile."

Voice: James, eleven_v4, one take (20.6 s, 277 credits) -> `scripts/vsplice.py` (line 1 at 1.24, the rest at 1.12, gaps 0.08-0.46 s: the
longer one after "scar." leaves room for the croc's sob) -> `public/axolotl/vo/tight.mp3` (17.9 s), first word 0.11 s, "lose your arm"
2.27 s, "for good" 2.73 s. Word times: Scribe (0 credits) remapped by vsplice, then refined to the loudness chunks with
`scripts/refine_words.py 4,9,8,3,4,7,2,4,3,2,8`.

## Build
Shark formula, animal-powers series, no captions. Scene `src/Axolotl.tsx`, all drawn in code:
- the guy = the code-drawn front view (catland rig) with four-finger cartoon hands (`Hand`: palm + 1-5 fingers, wiggle); arm B is the
  axolotl arm (`ArmB`): one quadratic limb with the cut at 27 % of it (upper arm, never the shoulder - the axolotl can't regrow its
  shoulder girdle); the regrown part grows out of the cut scaled by `len` x `sz` (each round smaller: 1, 0.9, 0.66, 0.4, with 4, 3, 2,
  1 fingers), pink (axolotl colour, `fresh`) fading to a pale pink; a `bud` that swells and shrinks; a `scar` cap with stitches;
  `aBack` puts his last arm behind his back (the elbow pokes out); a music note when he whistles;
- the crocodile (`CrocMouth` + `CrocFront`, two passes so his arm sits between them): side view facing left, origin at the snout tip,
  the lower jaw opens about the hinge, a thick neck curving down into the river, teeth that interlock, moods calm / hungry / happy
  (chewing) / sad / shock / sly, a bib, a tear, a tongue lick, the bitten-off piece sticking out of its lips; in the hook its upper jaw
  line sits 20 above his arm, so every regrowth grows right into its open mouth;
- the axolotl (`Axolotl`): front view, wide pink head with the famous smile, six feathery gills that sway, front legs (one lifts and
  wiggles its fingers), back legs with five toes, a finned tail, moods smug / proud / laugh / worry / shock, `tuck` hugs its legs in;
  it lives under the see-through front water and swims up to the surface for its shot;
- the riverbank: far meadow with trees, the near meadow with tufts, flowers and cattails, the mud bank, an opaque back river and a
  see-through front river (`WaterFront`, paper off) with shine lines and splash rings;
- inserts: X-RAY: AXOLOTL LEG (`XRayLeg`: a dashed cut on the humerus, a glowing pink BUD, the leg grows out of it with the bones
  forming behind the tip, BONES flash gold, four fingers with their bones) with DAYS 0 -> 42 (6 WEEKS); SAME LEG, 5 CUTS (`XRayCuts`:
  five X-ray slots under one red dashed line, scissors snip each in turn, the regrowths get worse - whole, whole, 2 fingers, a spike,
  a scar - SAME SPOT, x5); X-RAY: YOUR ARM (`XRayScar`: the bone end under a scar cap, a little bud bumps into it, JUST A SCAR);
  a BITES 1 -> 5 counter in the hook.
Shots: 0 s the croc's jaws shut on his arm (CHOMP), it pops off, the croc drops back with it (splash), a pink arm grows (0.30-0.56,
GROWS BACK), he lifts it and wiggles the fingers, the croc lunges again; snaps 0.98, 1.40, 1.74, 2.06 (each new arm grows into the open
mouth, smaller); 2.13 only a bud, it shrinks, the scar forms; 2.24 close-up, the stump beside his shocked face (SCAR, FOR GOOD 2.90), the
croc sinks back; 3.72 the axolotl at the surface waves its leg (EASY); 4.30 X-RAY A (BUD 4.73, WHOLE LEG 5.30, BONES 6.38, fingers
6.50-6.95, DAYS to 42 at 7.75, 6 WEEKS at "six"); 8.52 SAME LEG, 5 CUTS (snips 9.49, 9.90, 10.22, 10.54, 10.84; x5 at "times"); 11.66 the
croc waits on the bank in a bib, mouth open - a bud tries and stops (STOPPED 12.20), the croc's face falls, it sobs (SOB, laugh), the
axolotl laughs under the water; CTA 12.30-14.90; 13.52 X-RAY C (JUST A SCAR at "scar"); 14.86 he hides his last arm behind his back,
whistles and tiptoes off, the axolotl tucks its legs in, the croc follows him and lunges (17.36); CommentAsk "How many bites would you
risk?" from 15.0; 18.2 loop push to frame 0 (the croc's jaws on his arm).
Sounds: all from the kit library (chomp, crocodile snap and hiss, splash, pop, whoosh, fwoop, shimmer, ding, squeak, tick, record_scratch,
crowd_gasp, bubbles, zap, scanner, squelch, stretch, shing, page_flip, clack, creak, wrong, sad_trombone, crowd_laugh, scribble, bonk,
whoosh_slow, step) - no new sounds, 0 credits; every effect after frame 0 sits 3 dB lower, the CTA's pops 8 dB lower than the kit
default. Mix check: `AxoFx` is the effects alone (`render.mjs AxoFx work/fx.wav`) - against the voice per 50 ms they sit a median
22.4 dB under it while he speaks; the closer windows are the frame-0 CHOMP under the first syllable (the hook hit) and the pause after
"axolotl,". The record scratch was cut to its first scratch (the file scratches again 0.6 s later, on "for good").
`node scripts/check-loop.mjs Axo` = seamless loop (first vs last 0; frame 0 vs 0.5 s: 29.2, moving).
Thumbnails ("NOT FOREVER": the hook at 1.2 s - he laughs while the croc's open jaws close round his second arm, growing back pink inside
its mouth; the smug axolotl under the water on the cover): `BUNDLE=work/bundle2 COMP=ThumbTall SCALE=1 node scripts/stills.mjs --bundle 0`
(then ThumbWide, which renders at WideFit 0.9 with the text on the left, clear of his face).
Render: `node scripts/render.mjs Axo renders/axolotl-1080x1920.mp4 1` (18.2 min on 4 CPUs). The sound was rebuilt instead of kept:
`AxoFx` (the effects alone, 10 s) + the voice at 0.1 s mixed in ffmpeg (`aformat=sample_rates=48000:channel_layouts=stereo,adelay=100|100`
on the voice, `amix=inputs=2:normalize=0`) and remuxed with `-c:v copy` (Remotion's own AAC track ran 18.75 s). Final: 1080x1920, 60 fps,
18.7 s (1122 frames), -21.1 LUFS, peak -5.5 dBFS.
Pop scan (`scripts/popscan.py`): 65 flags, all intended - the snaps and shakes in the hook, the cuts, the mood switch in the close-up,
the X-ray panels and the five-cuts card opening and closing, the cards (WHOLE LEG, BUD out, BONES flash, 6 WEEKS, SAME SPOT), the croc's
jaw opening, STOPPED, the bud bump under the scar, the CommentAsk and the loop push.
