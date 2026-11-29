# What if you could spin webs like a spider?

The user, 2026-11-29 (second session that day): "next idea". Shark formula (the backfire hits his body by ~3 s), animal-powers
series, no captions. The biggest superpower wish the channel had not made yet: webs (the most famous animal-power hero there is).
Cadence: the last three uploads are the axolotl (arm, regrowth; crocodile), fly-high (wings / breath) and the cat landing (chin,
falls) - the spider is a new animal, sticky webs and skin are a new theme, and the swing at frame 0 is 8 uploads after the gibbon's.
A fifth ladder (the speed ladder climbed to 23K, the #3 Short) was screened first, but none passed today (list below).

## Premise screen (CLAUDE.md, Growth) - written before the art
1. WISH: spin webs and swing on them - the classic web-slinger wish every kid knows. The comment bubble asks it as "what if you
   could shoot webs like a spider??".
2. BACKFIRE: the web works too well - it catches YOU. A spider gets away with it because its legs have tiny branched hairs and a
   non-stick coating; your skin has neither, so the first time you touch your own web you're glued into it (the owl's kind of catch:
   the power traps your body - the owl couldn't move his eyes, he can't move at all). Earlier screens parked webs because the catch
   "does not hurt"; this one is shown as being stuck in the web like a fly, with the spider sizing him up for lunch.
3. ICON: a spider in its web - the most famous animal trick of all.
4. FEEL IT NOW: your skin ("Your skin doesn't.").
5. SHOW IT: frame 0 = he swings on a silk line beside a smug spider dangling on its own thread (the power at its best, a whoosh on
   frame 0); ~2.3 s he swings into his own web, SPLAT, and the close-up shows his face glued to the sticky threads (STUCK).
6. NUMBER: a spider touches its own glue HUNDREDS of times for every web it builds and never gets stuck (a live counter on the
   spider walking across the web).
Comedy hit: the silk comes out of your rear end - he does the hero wrist pose, nothing comes out, then a line shoots out behind him
and he dangles from it upside down, exactly like the spider. Ending (loop): "So now he butters himself before every swing." - he
slathers butter on (his own non-stick coating) and swings off = frame 0 (where he splats into the web again).

Candidates screened the same day (2026-11-29, second session):
- spider webs (picked) - the top wish left, an icon, a trap backfire shown on his body by 2.3 s, and a loud shareable gag;
- breath-hold ladder (hippo -> sperm whale -> beaked whale; another channel's ranking got 2.5M) - still no clean body backfire for the
  top rung, and breath was the fly-high's backfire 2 uploads back: make it once breath is 4 uploads back;
- strength ladder (ant -> dung beetle) - reliable numbers exist only for insects, and the top rung repeats the dung beetle's spine;
- "loudest animal" ladder (lion 114 dB -> bat 140 dB; bats switch their ears off with every call) - a weak wish;
- cold ladder (penguin -> wood frog frozen solid; the frog floods its blood with sugar) - a weak wish, passive;
- porcupine quills (falling porcupines stab themselves) - falls 3 uploads back, and the "about a third have healed fractures" number is
  the gibbon's again;
- bear hibernation (sleep through winter) - bears lose 29 % of their strength in 110 days, people in bed 54 % in 90 days (Lohuis
  et al. 2007): not a striking contrast, and the opening would be him lying down;
- racehorse speed (most racehorses bleed into their lungs) - lungs 2 uploads after the fly-high, and grim;
- electric eel (80 % of its body is electric organ) - parked as weird anatomy on 11-26, eel done before.
Live comments: yt-dlp hit YouTube's sign-in check on the 8 newest Shorts again (not bypassed); vidIQ has 3 credits (calls cost 5+),
so the comment bubble is made up (cartoon handle).

## Facts (verified 2026-11-29; article sites are blocked here, so from search summaries of the paper and its press releases)
- Briceño & Eberhard 2012, Naturwissenschaften 99: 337-341, "Spiders avoid sticking to their webs: clever leg movements, branched
  drip-tip setae, and anti-adhesive surfaces" (Smithsonian Tropical Research Institute / University of Costa Rica; golden silk
  spider Nephila clavipes and Gasteracantha cancriformis, filmed with close-up lenses): orb weavers push against their sticky lines
  hundreds or thousands of times while building each orb without getting trapped; three traits keep them free - dense branched
  hairs that shrink the contact with the glue, careful leg movements, and a chemical non-stick coating (legs washed with hexane
  stuck more strongly). The older "oily feet" evidence was weak; behaviour alone can't explain it.
- Spiders spin silk from spinnerets at the rear end of the abdomen; a spider hangs from its dragline, which comes out of its rear.
- Not used: "five times stronger than steel" (a rough per-weight estimate; in absolute terms dragline silk is only comparable to steel).

## Script (58 words)
"Spin webs like a spider, and you'd glue yourself into your own web. A spider touches its own glue hundreds of times a web, and
never gets stuck. Its legs have tiny branched hairs and a non-stick coating. Your skin doesn't. And the silk comes out of your rear
end. So now he butters himself before every swing."

Voice: James, eleven_v4, one take (20.96 s, 309 credits) -> `scripts/vsplice.py` (line 1 at 1.24, the rest at 1.12, gaps 0.06-0.42 s:
the longest after "rear end." leaves room for the laugh) -> `public/spider/vo/tight.mp3` (17.8 s), first word 0.13 s, "glue" 1.88 s,
"own web" 2.68-2.86 s. Word times: Scribe (0 credits) remapped by vsplice, refined to the loudness chunks with
`scripts/refine_words.py 5,8,11,4,10,3,3,6,2,6`.

## Build
Shark formula, animal-powers series, no captions. Scene `src/Spider.tsx`, all drawn in code:
- the guy = the code-drawn front view (axolotl rig, arm bones 82 so his hands reach above his head) with a whole-body rotation about the
  hip (the swing, the flip, the dangle), four-finger hands, butter smears + glints (`butter`), web scraps (`scraps`), a butter stick;
- the spider (`SpiderC`): front view, an orange garden-spider abdomen with a white cross of dots behind a brown head, two big eyes +
  two small, fangs, eight two-segment legs that walk / tap his nose / hold a fork and knife, moods smug / happy / laugh / hungry
  (tongue) / shock, its own dragline (it rides beside him at frame 0 and dangles upside down from its rear in the gag);
- the web (`Web`): 18 spokes, a 10-turn sticky spiral with ~500 glue droplets, a frame and seven anchor threads (branch, trunk, bush,
  grass); it ripples on impact and on the snap-back (`webWarp`), a frame thread snaps and it sags; a second copy, clipped to a circle
  round him, draws the threads over his body once he's glued in; after the fall only strands hang from the branch;
- the garden: a picket fence and clouds far back, grass with flowers, a bush, the tree on the right and its long branch over the web;
- ZOOM: SPIDER LEG (`ZoomLeg`, a magnifier panel): the hairy leg comes down on a sticky thread, only the branched hair tips touch the big
  glue droplet (it squashes a little), the hairs flash gold (BRANCHED HAIRS), a shine sweeps the leg (NON-STICK), it lifts off clean;
- counters: GLUE TOUCHES 0 -> 900 (ONE WEB) while the spider laps the spiral.
Shots: 0 s he swings on a silk line (whoosh, speed streaks), the smug spider riding its thread beside him; 1.88 SPLAT into his own web
(the web ripples, the line flies off); 2.08 close-up: his face squashed into the sticky threads (STUCK 2.3, OWN WEB 2.68); 3.56 the web
wide: the spider laps the spiral (EASY, GLUE TOUCHES to 900 by "web", HUNDREDS), walks to his face, boops his nose, NEVER STUCK, fork
and knife: LUNCH? (7.44); 7.98 ZOOM: SPIDER LEG; 11.42 he yanks a hand, the glue strands stretch (STICKY) and SPROING it back (12.04), a
frame thread snaps (12.28) and he drops out; 12.55 he lands on the grass, hero wrist pose, PFFT, then FWIP (13.50) a line shoots out of
his rear and yanks him up, he dangles upside down (REAR END + arrow), the spider slides down beside him the same way (SAME, laugh 14.38);
15.02 he butters himself (BUTTER), sparkles (NON-STICK?), grabs the line and swings off (SWING) -> the loop push at 18.16 to frame 0.
CTA 12.10-14.70; CommentAsk "Would you still want webs?" from 15.2; comment bubble "what if you could shoot webs like a spider??"
(@sticky_doodle, 3.1K) 0-1.5 s.
Sounds: all from the kit library (whoosh, creak, splat, squelch, thud, twang, record_scratch, strain, stretch, fwoop, tick, tick2, ding,
squeak, pop, shing, gulp, shimmer, boing, slide_down, slide_up, click, pfft, zip, crowd_laugh, brush) - no new sounds, 0 credits; every
effect after frame 0 sits 3 dB lower, the CTA's pops 8 dB lower than the kit default. `SpiderFx` is the effects alone for the mix check.
`node scripts/check-loop.mjs Spider` = seamless loop (first vs last 0; frame 0 vs 0.5 s: 41.6, moving).
Mix check (`SpiderFx` against the voice per 50 ms): effects a median 25 dB under the voice while he speaks; the frame-0 whoosh was cut to
-15 dB / 0.55 s so it doesn't cover "Spin webs", the snap-back boing lowered to -21.
Thumbnails ("OWN WEB": him glued spread-eagle into his own web, the smug spider beside his face with a fork and knife; no threads over
the faces): `BUNDLE=work/bundle2 COMP=ThumbTall SCALE=1 node scripts/stills.mjs --bundle 0` (then ThumbWide, WideFit 0.9, text on the left).
Render: `node scripts/render.mjs Spider renders/spider-1080x1920.mp4 1` (21.5 min on 4 CPUs). The sound was rebuilt: `SpiderFx` (9 s) + the
voice at 0.1 s mixed in ffmpeg (`aformat=sample_rates=48000:channel_layouts=stereo,adelay=100|100` on the voice, `amix=inputs=2:normalize=0`)
and remuxed with `-c:v copy`. Final: 1080x1920, 60 fps, 18.65 s (1119 frames), -21.2 LUFS, peak -6.5 dBFS.
Pop scan (`scripts/popscan.py`): 52 flags, all intended - the cuts, the mood switch in the close-up, the spider starting its laps, the
counter end, the boop and the fork, the zoom panel (in, gold hairs, shine, lift-off, out), the snap-back, the drop, the landing, the wrist
shake, the CommentAsk, the first butter rub, the grab and the loop push.
