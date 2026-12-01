# What if you had a killer whale's teeth?

The user, 2026-12-01: "next idea". Shark formula (the backfire hits his body by ~3 s), animal-powers series, no captions. Cadence: the
last uploads are porcupine (armour, falls, skin), the regrowth ladder (regrowth, arms, legs) and racehorse (speed, legs, lungs, heart);
teeth were last in the piranha (10 uploads back); the orca is new (the great white was the co-star of the shark gills, 15 back).

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: a killer bite - the bite of the animal great white sharks run from; "you could eat a great white shark". The comment bubble
   asks it as "what if you had a killer whale's teeth??". Bites are the channel's #3 theme (shark 19K, beaver 8.1K, piranha 4.3K).
2. BACKFIRE: shark skin is covered in tiny teeth (dermal denticles, built like teeth) - it is sandpaper, so eating sharks grinds your
   teeth down to the gums; the orcas that eat sharks have teeth worn flat, and orcas only get one set. Hits the very thing you wanted
   (the bite) and hurts your body (no teeth, for good).
3. ICON: the killer whale (a 6-year-old can name it; "orcas eat great white sharks" is a famous trick).
4. FEEL IT NOW: your teeth - run your tongue over them.
5. SHOW IT: frame 0 = he chomps a bite out of a great white beside a smug orca (CHOMP); ~2.5 s close-up: he chews and his pointy
   teeth grind down to stumps (SCRAPE, TO THE GUMS).
6. NUMBER: in two hunts, orcas ate sixteen sharks (a counter of 16 sharks); one set of teeth for life (1 SET).

Candidates screened the same session (the strongest wish that passed all six was kept):
- killer whale's teeth (PICKED) - passes all six.
- cat's claws (Wolverine claws -> if you stop scratching they curl into your fingertips, or you climb up and can't climb down): the
  curl repeats the beaver's catch, the stuck-in-a-tree catch doesn't hurt.
- hairy frog claws (Wolverine claws -> sharp bones stab out through your own skin, Blackburn et al. 2008): the best backfire, fails
  ICON (again).
- bee sting (a deadly sting -> the barbed sting rips your insides out): barbs 1 upload after the porcupine, a weak wish, widely known.
- elephant teeth (six sets -> when the last set wears out you starve): weak wish.
- crocodile bite (the strongest bite measured -> the opening muscles are so weak a hand can hold the jaws shut): no hurt, well known.
- husky stamina (never get tired -> about half of racing sled dogs get stomach ulcers): weak picture, grim.
- reindeer eyes (see in the Arctic night -> the eye turns blue under pressure, blurrier): the pressure is only a proposal; the cat's catch.

## Facts (verified 2026-12-01 from search summaries of the papers; the article sites are blocked from this container)
- Orcas kill and eat great white sharks (off South Africa since 2015 the pair Port and Starboard, removing the livers; Farallon Islands);
  great whites leave an area when orcas show up (Jorgensen et al. 2019, Sci Rep).
- Ford et al. 2011 (Aquatic Biology 11: 213-224, "Shark predation and tooth wear in a population of northeastern Pacific killer
  whales"): offshore killer whales eat Pacific sleeper sharks - "a minimum of 16 individuals were consumed over the 2 encounters" (one
  off northern British Columbia in 2008, one in Prince William Sound, Alaska, the next year - CBC);
  their apical tooth wear is far greater than in resident and transient killer whales, which the authors propose is at least in part
  due to abrasion from the dermal denticles in shark skin. Nature News: the average offshore orca has worn its teeth right down,
  exposing their pulpy centres; Scientific American: "Teeth Worn to the Gums".
- Dermal denticles ("skin teeth"): an enamel-like outer layer, dentine, a pulp cavity - built like teeth; shark skin was used as
  sandpaper (shagreen) for hundreds of years.
- Killer whales have one set of teeth for life (toothed whales are monophyodont); 40-56 teeth, up to about 10 cm long (Britannica,
  SeaWorld).
- Not used: how long great whites stay away (sources say "within a day" to "up to a year"); bite force (never measured).

## Script (57 words)
"Get a killer whale's teeth, and you could eat a great white shark... and grind your teeth down to the gums. In two hunts, orcas ate
sixteen sharks. But shark skin is covered in tiny teeth, like sandpaper. Shark-eating orcas wear their teeth flat. And they only get one
set. So now he keeps a spare set."

Voice: James, eleven_v4, one take (21.92 s, 302 credits; Scribe word times 0 credits) -> `scripts/vsplice.py` (line 1 at 1.24 in three
pieces with the pauses cut, the rest at 1.12) -> `public/orca/vo/tight.mp3` (18.26 s), first word 0.12 s, "grind" 3.28 s. Word times
refined with `scripts/refine_words.py 13,8,3,4,10,6,6,1,6`.

## Build
Scene `src/Orca.tsx`; the guy rig `src/rig.tsx` (trimmed from videos/porcupine: no powers, `noMouth` + `headTf` / `headPt`, so his mouth
is drawn on its own in head space - the frame-0 tail tip sits between his lower and upper layer of teeth). New pieces: `OrcaMouthBack` /
`OrcaMouthFront` (orca cones on both jaws: `open`, `wear` 0 -> 1 down to flat stumps with red pulp dots, `side` grind, `smile` grin ->
grimace, `chunk` of shark skin), a side-view `Orca` (black / white chin + eye patch + grey saddle, a hinged lower jaw: with the mouth open
the closed jaw is masked out of the body and drawn rotated, worn teeth stay taller so they read), the great white from videos/sharkgills
with a jagged bite masked out of its tail (`bite`), shock / scared / dizzy moods and `flip`, little sharks for the hunts, a sunken plank
on two rocks (rough -> smooth, sawdust), a giant clam, wind-up chattering teeth, ZOOM: SHARK SKIN (denticles) and X-RAY: ORCA TEETH
(YOUNG vs SHARK EATER) panels. New sounds synthesized in `scripts/sfx_orca.py` and added to the kit: grind, sand, chatter.
Shots: 0 s underwater, he holds a great white by the tail and bites the tip (CHOMP; comment bubble "what if you had a killer whale's
teeth??", @chompy_doodle, 3.4K) beside a smug orca; 0.95 RIP, the shark darts off with a bite out of its tail; EASY; 2.62 close-up (he is
scaled 1.35x for it): chewing, GRIND 3.28 (teeth wear 3.22-4.36, grimace, sweat, grit), 4.42 the chunk spat out, TO THE GUMS; 5.12 wide:
SHARKS EATEN 0 -> 16 IN 2 HUNTS (two orca passes through two schools); 8.62 the great white back, ZOOM: SHARK SKIN, TINY TEETH 9.99;
10.86 he sands a plank with the shark (SANDPAPER 11.15, four strokes, SHINE 12.06, laugh); 12.28 the orca laughs at him, its teeth flat
(oops 13.12), X-RAY: ORCA TEETH 13.0, FLAT 13.84; 14.72 both glum: 1 SET 15.43, FOR LIFE; 16.48 the clam opens, chattering teeth hop to
his hand, CLICK 17.86, grin; the great white swims back, sees the grin and turns tail 18.2, he lunges -> push 18.64.
CTA 12.45-15.05; CommentAsk "What would you bite first?" from 16.59.
`node scripts/check-loop.mjs Orca` = seamless loop (frame 0 vs 0.5 s: 22.3, moving). Mix: the effects-only `OrcaFx` render mixed with the
voice in ffmpeg (voice 14.9 dB over the effects, median, while he speaks; the underwater bed at -31 dB), -21.8 LUFS.
Render: `node scripts/render.mjs Orca work/orca-raw.mp4 1` (16 min on CPU); EASY nudged in from the left edge afterwards, so frames
90-160 were re-rendered (`render.mjs Orca work/patch.mp4 1 90-160`) and spliced in (trim + concat, crf 16; the seams match the full
render); sound = `OrcaFx` + the voice mixed in ffmpeg and muxed in. Final: 1080x1920, 60 fps, 19.13 s (1148 frames), -21.8 LUFS, true
peak -6.4 dBFS. Pop scan: 68 flags, all on the cuts, the bite tearing off, the bubble / sticker / panel pops, the mood swaps, the spat
chunk, the eaten little sharks, the sanding strokes and the loop push.
