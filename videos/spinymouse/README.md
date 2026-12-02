# What if you could heal like a spiny mouse?

The user, 2026-12-02: "next idea". Animal-powers series, shark formula (single power, backfire on his body), no captions.
First video with the LOOP WITHOUT AN ENDING rule (the user, same day): no slide push at the end - the last shot comes back to the
frame-0 picture and the last line ("So he's back to petting the cat.") is spoken over it, then it just loops.
Cadence: the last uploads are the breath ladder (breath, soft bones), orca (teeth) and porcupine (quills). Regrowth / healing was last
in the regrowth ladder (4 back) - the channel's best theme (axolotl 35K, starfish 27K, lizard 15K, regrow ladder 8.1K). The cat was a
co-star in the cat's eyes and cat landing (7+ uploads back); the spiny mouse is new.

## Premise screen (CLAUDE.md, Growth) - written before the voice and the art
1. WISH: heal like Wolverine - any wound closes, no scar (the regrowth wish, the channel's #1 theme).
2. BACKFIRE: to do it the spiny mouse's skin is about 20 times weaker than a normal mouse's and tears off at the lightest pull - so
   the thing that heals you is also what keeps you getting hurt: one grab and your skin rips right off (his forearm skin comes off
   like a sleeve in the cat's claws at 4.6 s; his hand's skin at a high five).
3. ICON: a mouse (and a cat) - every kid knows both; the spiny mouse's trick (skin tears off, the mouse escapes) is the story.
   The weakest check: "spiny mouse" itself is not famous - compare with the tardigrade (weak icon, 1.4K) and the axolotl.
4. FEEL IT NOW: your skin - the forearm and hand you are holding the phone with.
5. SHOW IT: frame 0 = the cat's swipe, three scratches zip shut (HEALED); the rip on his arm at 4.6 s in a close-up (a bit later than
   ~3 s: the first line carries the wish).
6. NUMBER: 20 times weaker (a SKIN STRENGTH bar chart x1 vs x20); about a month to grow back (DAY 0 -> 30).

Candidates screened the same session: spiny mouse healing (PICKED); electric eel "shoot lightning" (still no study on whether eels
shock themselves - no verified backfire); kangaroo (tail = fifth leg, hind legs move together - no hurt); eagle eyes (the owl's catch
again); gorilla / chimp strength (no reliable number - chimps are only ~1.35x stronger, O'Neill 2017); monkey tail (no verified catch
yet); cheetah (still no body backfire); octopus ink (weak wish).
Live comments: yt-dlp hit the sign-in check on 7 of 8 Shorts (not bypassed), the racehorse has 0 comments; vidIQ is out of credits
until 12-06 - the comment bubble is made up (@scratchy_doodle).

## Facts (verified 2026-12-02 from the paper and its coverage; Seifert et al. 2012, Nature 489: 561-565)
- Skin autotomy in African spiny mice (Acomys): the skin tears under very low tension; house-mouse (Mus) skin was 20 times
  stronger (2.3 vs 0.11 MPa) and took about 77 times more energy to break. Voice: "twenty times weaker than a normal mouse's".
- They lose skin to escape a predator's grip (the paper; National Geographic "self-flaying skin").
- Healing: fast wound contraction, then the hair follicles regrow; the wounds were no longer visible at day 30, covered in new
  spiny hair, without a scar (scar-free regeneration; ear-hole punches regrew cartilage and follicles too). Voice: "It grows back
  in a month."
- Not used: the "heals in half the time" figure (a blog, not the paper).

## Script (63 words)
"Heal like a spiny mouse, and a cat scratch would vanish without a scar. But one grab, and your skin rips right off. Its skin is
twenty times weaker than a normal mouse's. A cat grabs it, the skin tears, the mouse runs. It grows back in a month. Yours would rip
at every high five. So he's back to petting the cat."

Voice: James, eleven_v4, one take (23.6 s, 313 credits, word times from the generation) -> `scripts/vsplice.py` (line 1 at 1.2, the
rest 1.15, the last 1.12) -> `public/spinymouse/vo/tight.mp3` (19.17 s), first word 0.17 s in the video (`check-hook.py`: hook OK);
word times refined with `scripts/refine_words.py 5,9,3,6,10,4,3,3,6,4,3,1,6`.

## Build
Scene `src/SpinyMouse.tsx`; the guy rig `src/rig.tsx` (from videos/breath, plus `skinB` / `handB`: his right forearm / hand with the
skin peeled off, pink with a torn edge); `src/cat.tsx` = the front-view cat from videos/catland as a module (plus claws and a slot
for what the paw holds). New pieces: a side-view spiny mouse (spines along the back, `bald` = the back skin torn off, `spines` = how
far they have grown back, run cycle, a grey "normal mouse" variant), the torn coat, the peeled skin sleeve with its glove, a glove,
a room set (striped wall, window, a mouse portrait, wooden floor, rug, table), the SKIN STRENGTH chart, a nest.
The opening shot is a function of an opening clock tau = t - TLAST in the last shot and t in the first, so the last shot (petting the
cat, it gets annoyed, lifts its paw) runs straight into frame 0 (the swipe). `LoopOut` in the new `cut` mode; the comment bubble pops
back in 0.4 s before the end. `check-loop.mjs`: seamless loop, hook OK, hidden cut (6.8).
Shots: 0 A swipes (HEALED, ZIP, NO SCAR) - 3.92 B the rip close-up (GRAB, RIIIP, SKIN: OFF) - 7.05 C the chart (20x WEAKER) - 10.12 D
the cat grabs the spiny mouse (GRAB, RIIIP, BYE, laugh) - 13.3 E the nest (DAY 0 -> 30, NO SCAR) - 14.6 F the high five (HIGH FIVE,
RIIIP, laugh) - 17.15 G petting the cat = frame 0. CTA 12.85; CommentAsk "Would you swap your skin?" 15.56-17.07.
Sound: the effects-only `SpinyMouseFx` render mixed with the voice in ffmpeg and remuxed (-21.4 LUFS).
Thumbnails: the rip - his pink forearm, the sleeve hanging from the cat's paw, the smug mouse on his head: "ONE GRAB / SKIN OFF".
