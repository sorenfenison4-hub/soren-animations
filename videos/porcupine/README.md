# What if you had a porcupine's quills?

The user, 2026-11-30 (second session that day): "make 1 more video" after the regrowth ladder. Shark formula (the backfire hits his
body by ~3 s), animal-powers series, no captions. Cadence: the last uploads are spider (skin, trap), racehorse (legs, lungs) and the
regrowth ladder; falls were last in the cat landing (7 uploads back), armour in the turtle (long ago); the porcupine and the dog are new.

## Premise screen (CLAUDE.md, Growth) - written before the art
1. WISH: nothing could ever bite or grab you - built-in armour you can't be attacked through (the bully / big-dog fantasy). The comment
   bubble asks it as "what if you had a porcupine's quills??".
2. BACKFIRE: the first time you fall, you stab yourself - porcupines fall out of trees and land on their own quills, and each quill's
   barbs make it slide in easily and stick hard. It hits his own body (he sits down hard on his quills, close-up by ~3 s).
3. ICON: the porcupine (every kid knows it bristles its quills).
4. FEEL IT NOW: your back and your rear - you're sitting on it while you watch.
5. SHOW IT: frame 0 = a dog's jaws clamped on his quilly arm (CHOMP), it yelps off with a nose full of quills; 2.75 he sits down hard,
   close-up, STAB.
6. NUMBER: half the push to go in, four times the pull to get out (x½ / x4 meters).
Candidates screened the same session: see videos/regrow/README.md (the regrowth ladder was made first); porcupine picked as the best
single power left (earlier screens parked it only because falls / armour were too recent).

## Facts (verified 2026-11-30, search summaries of the papers)
- Porcupines fall out of trees now and then and get impaled on their own quills; their quills carry antibiotic free fatty acids,
  which may limit infection from such self-injury (Roze, Locke & Vatakis 1990, J Chem Ecol, "Antibiotic properties of porcupine
  quills"; Roze's later work).
- Barbs: a barbed quill needed about half (54 % less) the force to go into tissue and about four times the force to pull out
  (0.44 vs 0.11 N) compared with a quill whose barbs were removed (Cho et al. 2012, PNAS 109: 21289-21294).
- Not used: "30,000 quills" (an old estimate nobody counted, per Johns Hopkins University Press) and "30 % healed fractures" (source
  not confirmed).

## Script (58 words)
"Get a porcupine's quills, and the first time you fall, you'd stab yourself. Nothing would dare to bite you. But porcupines fall out
of trees, and land on their own quills. Each quill has tiny barbs. It slides in with half the push, and takes four times the pull to
get out. So now he never sits down."

Voice: James, eleven_v4, one take (20.96 s, 300 credits; Scribe word times 165 credits this time) -> `scripts/vsplice.py` (line 1 at
1.24, the rest at 1.12) -> `public/porcupine/vo/tight.mp3` (19.53 s), first word 0.13 s, "stab" 3.04 s. Word times refined with
`scripts/refine_words.py 4,6,3,6,10,2,5,7,2,7,2,4`.

## Build
Scene `src/Porcupine.tsx`; the guy rig is shared from videos/regrow (`src/rig.tsx`, with a `quill` option: cream dark-tipped spikes
round his head and body, behind him). New pieces: a park (grass, a tree with a branch that SNAPs, a bench for the end), a front-view
porcupine (`Porky`: fanned quills, smug / ouch / shock, a reaching paw, its own quills stuck in its paws), a side-view dog (`Dog`:
a jaw that opens, running legs, quills in its nose, sob tears, a sly sneak), a ZOOM: ONE QUILL panel (barbed tip, skin block), pliers,
x½ / x4 meters.
Shots: 0 s the dog's jaws on his arm (CHOMP; comment bubble "what if you had a porcupine's quills??", @spiky_doodle, 2.7K), 0.18 YELP,
it runs off; 1.64 he laughs, trips, 2.75 sits down hard (THUD), close-up: STAB, X-ray flashes of the quills pointing into him, 3.42
BOING up; 4.24 the dog sobs (NO BITES); 6.30 the porcupine reaches for a leaf, SNAP 7.30, WHUMP 7.75, its own quills in its paws
(EVEN IT, OUCH 9.20, laugh); 10.45 ZOOM: ONE QUILL (BARBS 11.57; slides in 13.10-13.90, PUSH IN x½); 14.60 pliers on a quill in his
arm, PULL OUT x1 -> x4, POP 16.70; 17.50 the bench: he goes to sit, NEVER, stands; the dog sneaks back and lunges -> push 19.77.
CTA 12.55-15.15; CommentAsk "Would you still want quills?" from 17.66.
`node scripts/check-loop.mjs Porcupine` = seamless loop (frame 0 vs 0.5 s: 25.9, moving). Mix: effects a median 28 dB under the voice
while he speaks; the yelp, the trip whoosh, the boing and the porcupine's landing lowered 3-5 dB.
Render: `node scripts/render.mjs Porcupine renders/porcupine-1080x1920.mp4 1` (14 min). Final: 1080x1920, 60 fps, 20.33 s, -22.1 LUFS. Pop scan: 59 flags, all on the cuts, the dog's yelp, the fall, the jump, the branch snap, the zoom panel, the pliers pop and the loop push.
