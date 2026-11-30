# What if you could run like a racehorse?

The user, 2026-11-30: "next idea". Shark formula (the backfire hits his body by ~3 s), animal-powers series, no captions.
Speed is now the channel's #1 wish (the speed ladder: 28K on 11-30) - this is a second helping of it as a single power with a new
catch on your body. Cadence: the last three uploads are the spider (webs, skin), the axolotl (arms, regrowth) and the fly-high
ladder (wings, breath / blood oxygen); running and the horse are new (the speed ladder used legs 6 uploads back), the lungs 3 uploads
after the fly-high's breath. Regrowth (axolotl 27K, starfish 27K, lizard 15K) is the strongest theme but only 2 uploads back - a
regrowth ladder is the pick for the next upload (PLAN.md).

## Premise screen (CLAUDE.md, Growth) - written before the art
1. WISH: super speed - run as fast as a racehorse, 70 km/h (the fastest human tops out at about 44).
2. BACKFIRE: your lungs would bleed. A racehorse's heart jumps from about 30 beats a minute to 240 and pushes blood through its
   lungs so hard that the tiny vessels round the air sacs burst (exercise-induced pulmonary hemorrhage); most racehorses bleed into
   their lungs when they race. It hits the very thing you wanted (running fast) and your body.
3. ICON: a racehorse - every kid can name it; racing / galloping is its famous trick.
4. FEEL IT NOW: your lungs (take a breath).
5. SHOW IT: frame 0 = he gallops on chestnut horse legs neck and neck with a smug racehorse (the power at its best, a hoof hit on
   frame 0); 1.54 close-up: he coughs, his chest turns to an X-ray and red spots burst open in his lungs (POP x3, BLEED 2.27).
6. NUMBER: HEART 30 -> 240 beats a minute (a live counter with a thumping cartoon heart, x8); 70 km/h on the speed counter.
Comedy hit: the photo finish - his body crosses first, but the horse wins BY A NOSE (its long face tips over his head).
Ending (loop): "So now he lets the horse do the running." - he hops onto the saddle and rides off waving = frame 0.

Candidates screened the same day (2026-11-30):
- racehorse speed (picked) - the #1 wish with a new catch on your body; kept from the 11-27 screen ("grim, weaker icon than the
  cheetah"): shown as an X-ray, the gag is the photo finish;
- regrowth ladder (lizard tail -> axolotl leg -> starfish body -> flatworm from a crumb) - the channel's best theme, but regrowth only
  2 uploads after the axolotl: make it next;
- breath-hold ladder (hippo 5 min -> sperm whale -> Cuvier's beaked whale 3 h 42 min -> painted turtle months under the ice, which
  dissolves minerals from its own shell to soak up the acid, Jackson 2002) - breath exactly 3 uploads after the fly-high ladder, and
  the "bones dissolve" picture repeats the squeeze's flop: keep for later;
- dive ladder (penguin 564 m -> beaked whale 2,992 m; your lungs squeezed 300 times) - the mirror of the fly-high ladder (1.8K);
- electric eel "shoot lightning" - still no study shows eels shock themselves (Catania: an open question);
- chameleon "turn invisible" - the colour shows its mood and temperature: social, not your body;
- eagle eyes - the catch would be the owl's again (eyes that can't move);
- porcupine quills - armour wish (the turtle stalled), falls 4 back, its healed-fracture number is the gibbon's;
- cockroach "survive anything" - the catch (a week without its head) is grim.
Live comments: yt-dlp hit YouTube's sign-in check on the 8 newest Shorts again (not bypassed); vidIQ has 3 credits (calls cost 5+),
so the comment bubble is made up (cartoon handle).

## Facts (verified 2026-11-30; article sites are blocked here, so from search summaries of the sources)
- Speed: the fastest racehorse in the Guinness book is Winning Brew, a two-year-old Thoroughbred filly, about 70 km/h over two
  furlongs at Penn National on 14 May 2008 (Guinness lists 70.35 km/h; other sources 70.76). Usain Bolt peaked at about 44.7 km/h.
- Heart: "from a very slow 30 beats per minute at rest to an enormously impressive 240 bpm when galloping" (Royal Veterinary College);
  Racing NSW lists 30 resting and 210-250 when exercising (7-8 times); a horse's heart can top 250 at maximum effort.
- Bleeding lungs: exercise-induced pulmonary hemorrhage (EIPH) "occurs in the majority of Thoroughbred and Standardbred racehorses"
  (ACVIM consensus statement, Hinchcliff et al. 2015, J Vet Intern Med); blood is seen in the windpipe of 45-75 % of racehorses by
  endoscope after a race, and found in more than 90 % by washing the lungs (MSD / Merck Veterinary Manual). Cause: rupture of the
  lung capillaries; strenuous exercise drives the pressure in the lungs' blood vessels very high - a huge cardiac output plus a very
  negative pressure in the chest stresses the thin capillary walls until they fail (stress failure, West et al.).
- Not used: "nearly all / every racehorse" (only the lung-wash numbers say over 90 %); a horse's lung volume or cardiac output numbers.

## Script (57 words)
"Run like a racehorse, and your lungs would start to bleed. A racehorse can hit 70 kilometres an hour. Its heart jumps from 30 beats
a minute to 240, and pumps blood through its lungs so hard that tiny vessels burst. Most racehorses bleed into their lungs when they
race. So now he lets the horse do the running."

Voice: James, eleven_v4, one take (22.08 s, 311 credits) -> `scripts/vsplice.py` (line 1 at 1.24, the rest at 1.12, gaps 0.10-0.60 s:
the longest after "hour." for the photo finish) -> `public/racehorse/vo/tight.mp3` (18.65 s), first word 0.12 s, "lungs" 1.52,
"bleed" ~2.27. Word times: Scribe (0 credits) remapped by vsplice, refined to the loudness chunks (the three chunks of "...30 beats a
minute to two hundred | forty" merged by hand) - `src/data/words.json`.

## Build
Shark formula, animal-powers series, no captions. Scene `src/Racehorse.tsx`, all drawn in code:
- the guy = the code-drawn front view (videos/speed rig) on chestnut horse legs in profile: hip -> stifle -> hock -> hoof, a 4-key
  gait cycle, the two legs a beat apart (LEG_OFF 0.14, a bound), white socks, dark hooves, a flaxen tail; moods incl. cough, strain,
  tired; his chest X-ray (`ChestXray`: navy torso, two pink lungs, ribs, spine, blood spots that pop in three groups);
- the racehorse (`Horse`): side view, a dark bay with a white blaze, black points, mane and tail, saddle cloth no. 7 and a saddle;
  a 4-beat transverse gallop (each leg a 4-key cycle, offsets 0 / 0.1 / 0.38 / 0.48), body bob and pitch, a nodding head; moods smug,
  grin, calm, shock, annoyed, sheepish; `reach` stretches the neck up and tips the nose down (the lunge for the line); `HorseXray`:
  an X-ray window on its chest - lungs, ribs, a cartoon heart that thumps on the beats of heart_up.wav (`src/data/beats.json`);
- the racetrack: the grandstand (roof, rows of crowd, flags) at z 2600, the far rail at z 1350, the dirt track, the near rail at
  z 900 with the red-and-white FINISH post; dirt clods kicked up at every push-off;
- the photo finish: the world frozen at 5.42 s, drawn again in sepia inside a white photo frame (PHOTO FINISH), the horse at his depth
  with its head over his and its nose past the finish line;
- `LungLens`: INSIDE ITS LUNGS - seven air sacs wrapped in a net of red vessels that swell with each beat (PRESSURE, TINY VESSELS) and
  burst into red splats and drops (BURST);
- the field: five horses (bay, grey, chestnut, black, brown) at five depths; their X-ray windows light up one by one, red in four (MOST),
  the co-star's last (EVEN HIM, sheepish).
Shots: 0 s neck and neck down the track (comment bubble "what if you could run like a racehorse??", @giddyup_doodle, 2.6K, to 1.36);
1.44 close-up: cough 1.54 (HACK), X-ray 1.58 (LUNGS), pops 1.70 / 1.86 / 2.02, BLEED 2.27; 2.92 wide: RACEHORSE 0 -> 70 km/h (3.92),
the horse surges, he catches up (NECK AND NECK 4.62), lunges, the FINISH post 5.36; 5.42 PHOTO FINISH (flash, BY A NOSE 5.58, laugh,
a neigh); 6.06 the horse canters, its X-ray window (6.14), ITS HEART 30 (6.98) -> 240 (8.95), x8; 9.34 INSIDE ITS LUNGS (lens 9.40),
PRESSURE 11.52, TINY VESSELS 11.91, BURST 12.88 (just after the word; the pops fill the pause); 13.40 the field (MOST 13.64, windows
14.39-15.07, EVEN HIM 15.42); 16.34 he wheezes beside the horse, hops onto the saddle 16.74-17.02 (BOING, OOF), the annoyed horse
gallops off with him (THE EASY WAY 17.54) -> the loop push at 19.05. CTA 13.40-16.00; CommentAsk "Would you still want horse legs?"
from 16.61.
Sounds: kit library + three new: `hoof.wav` and `heart_up.wav` synthesized in `scripts/sfx_race.py` (0 credits; the heart's beat
times go to beats.json so the drawn heart thumps on them), `cough.wav` from the ElevenLabs connector's sfx (17 credits, one cough cut
from a 6 s take, prepped with kit/audio/prep_sfx.py); all three added to the kit. One hoof.wav per hoof landing of the racehorse.
Mix check (`RacehorseFx` against the voice per 50 ms): effects a median 19 dB under the voice while he speaks (24 dB above 250 Hz);
the heartbeat was lowered 8 dB, the cough and the lung pops sit ~10 dB under "lungs", the frame-0 whoosh was cut short.
`node scripts/check-loop.mjs Racehorse` = seamless loop (first vs last 0; frame 0 vs 0.5 s: 32.3, moving).
Thumbnails ("LUNGS BLEED": him galloping on horse legs, his chest an X-ray with blood in the lungs, shocked, the smug racehorse right
beside him): `BUNDLE=work/bundle2 COMP=ThumbTall SCALE=1 node scripts/stills.mjs --bundle 0` (then ThumbWide, WideFit 0.9, text on
the left).
Render: `node scripts/render.mjs Racehorse renders/racehorse-1080x1920.mp4 1` (24 min on 4 CPUs). The sound was rebuilt: `RacehorseFx`
(12 s) + the voice at 0.1 s mixed in ffmpeg (`aformat=sample_rates=48000:channel_layouts=stereo,adelay=100|100` on the voice,
`amix=inputs=2:normalize=0`) and remuxed with `-c:v copy`. Final: 1080x1920, 60 fps, 19.55 s (1173 frames), -21.2 LUFS, peak -5.1 dBFS.
Pop scan (`scripts/popscan.py`): 18 flags, all intended - the four cuts, the photo flash, the lung zoom opening (9.50) and closing
(13.27-13.38, the lens shrinks out over 0.16 s), the landing on the saddle (17.03) and the loop push.
