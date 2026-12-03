# What if you could hibernate like a bear?

The user, 2026-12-03: "next idea". Animal-powers series, shark formula (single power, backfire on his body), no captions, loops
without an ending (the last shot returns to the frame-0 picture under the last line). PLAN.md U3.
Cadence: the last uploads are spiny mouse (skin), breath ladder (breath, bones) and orca (teeth); legs / muscles are new, the
bear is a new animal (the polar bear was a different power, 20+ uploads back). Not a ladder (the breath ladder is 2 back).

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: sleep through the whole winter - "I wish I could hibernate" is one of the most common wishes / memes.
2. BACKFIRE: the bear keeps its muscles while it sleeps, you would not - you'd wake up barely able to stand (the rest you wanted
   wrecks your legs). Shown on his body at 2.7-3.3 s: he jumps up, the legs go noodle, he folds onto the floor (THUD).
3. ICON: a bear in a cave - every kid knows it.
4. FEEL IT NOW: your legs (you are probably sitting while you watch).
5. SHOW IT: frame 0 = both snoring in the cave through the winter (the power at its best); THUD in close-up at 3.3 s.
6. NUMBER: 110 days -> the bear keeps 71 % of its strength; three months in bed -> people keep about half (two live meters).
Weak point: hibernation is a passive power (the polar bear's "never be cold" stalled) - compare with the active ones.

Other candidates screened: the rest of PLAN.md's screened list (eagle eyes, cheetah, electric eel, monkey tail, kangaroo, gorilla
strength: reasons as on 12-02); wood frog freezing (weak icon, the catch is chemistry); basilisk lizard walking on water (the catch is
"it doesn't work"); frigatebird no-sleep (the dolphin's half-brain catch again); swift flying 10 months (the leg claim is a myth).
Comments: vidIQ out of credits until 12-06; the comment bubble is made up (@snooze_doodle).

## Facts (verified 2026-12-03)
- Lohuis, Harlow, Beck & Iaizzo 2007, Physiological and Biochemical Zoology 80(3): 257-269, "Hibernating bears conserve muscle
  strength and maintain fatigue resistance": black bears lost about 29 % of muscle strength (tibialis anterior) after 110 days of
  denning without food - about half the loss of bed-rested humans, who lose about 54 % in 90 days (the paper's comparison).
  Voice: "After a hundred and ten days in its den, a bear loses under a third of its strength. Three months in bed, and people lose
  about half."
- Not used: "humans would lose 90 %" (press coverage of Harlow 2001 only).

## Script (55 words)
"Sleep all winter like a bear, and you'd wake up barely able to stand. After a hundred and ten days in its den, a bear loses under
a third of its strength. Three months in bed, and people lose about half. The bear walks out to eat. You'd crawl to the fridge. So
he goes back to sleep."
Voice: James, eleven_v4, one take (20.2 s, 283 credits, word times from the generation) -> `scripts/vsplice.py` (line 1 at 1.15,
then 1.1 / 1.08, the last 1.05) -> `public/bear/vo/tight.mp3` (16.9 s), first word 0.14 s (hook OK); refined with
`scripts/refine_words.py 6,8,9,5,4,4,5,6,5,1,5`.

## Build
Scene `src/BearScene.tsx`, the guy rig `src/rig.tsx` (from videos/spinymouse: noodle legs / arms), `src/bear.tsx` = the polar
bear from videos/polarbear recoloured brown, plus sitting (soles to the camera), asleep / yawn / chew moods and a paw slot.
New pieces: a cave with a clipped cave mouth (winter -> spring, snowfall), leaf bed, twin-bell alarm clock, strength meters, a
bedroom with a time-lapse window, a dumbbell, a meadow with the cave mound and a berry bush, a fridge whose door swings open,
a month card. New sound: `alarm.wav` (synthesized, `scripts/sfx_alarm.py`).
Shots: 0 A asleep, NOV -> APR, alarm (RIIING) - 1.95 B up, stretch, WOBBLE, THUD, TOO WEAK - 4.2 C the bear stands, DAY 0 -> 110,
BEAR 100 -> 71 %, STILL STRONG - 8.95 D in bed, DAY 0 -> 90, 3 MONTHS, YOU 100 -> 46 % beside BEAR 71 %, dumbbell drops, HALF
GONE - 11.75 E the bear walks out, MUNCH - 13.45 F he crawls to the fridge, STUCK, the bear flicks the door open: BONK (laugh) -
15.3 G back to the cave = frame 0 (opening clock tau = t - TLAST). CTA 11.45; CommentAsk "Would you still hibernate?" 14.08-15.22.
`check-loop.mjs`: seamless loop, hook OK, hidden cut (5.9).
Thumbnails: the THUD close-up (dizzy on the floor, the bear asleep behind): "SPRING? / CAN'T STAND".
