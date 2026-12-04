# What's the fastest checkmate in chess? (18.9 s)

The user, 2026-12-04: "next idea, make this one about a chess opening". A one-off outside the animal-powers niche, at the user's request;
kept the channel's build (the guy, a smug animal co-star - the owl from videos/owl plays black -, the backfire on his body by ~3 s, a
live counter, one comedy hit, a sticker every ~1.5 s, no captions, a loop without an ending).
Opening picked: Fool's Mate (1.f3 e5 2.g4 Qh4#) - the fastest checkmate there is, a famous search question, and its "opening" (push the
f- and g-pawns) backfires on the one who plays it, which fits the premise screen's backfire idea.

## Premise screen (adapted - not an animal power)
1. WISH: win fast / attack first. 2. BACKFIRE: the two attacking pawn moves open the diagonal to your own king - you are mated in two.
3. ICON: chess, the queen, checkmate. 4. FEEL IT NOW: no body part (weak - a chess picture instead). 5. SHOW IT: frame 0 = him slamming
his pawn forward, smug; 2.3 s the queen lands, his king tips over, 2.56 his face slams the board (BONK). 6. NUMBER: 2 moves (counter
YOUR MOVES 0 -> 2). Comment bubble (made up): "what's the fastest way to lose at chess??" @pawn_doodle.

## Facts (verified 2026-12-04)
- Fool's Mate is the fastest possible checkmate from the starting position: only black can do it, mating on its second move with the
  queen (1.f3 e5 2.g4 Qh4#; 1...e6 works the same; f4 instead of f3 too). It needs two weak white moves and almost never happens.

## Script (58 words)
"Push these two pawns first, and you can lose at chess in two moves. It's called Fool's Mate. One pawn steps out. The owl opens a path
for its queen. Then the second pawn. Now there's a gap straight to your king. The queen slides in. Checkmate. Nothing in chess is
faster. So he tries those pawns again."
Voice: James, eleven_v4, one take (22.8 s, 302 credits) -> `scripts/vsplice.py` (line 1 at 1.2, the rest 1.08-1.14) -> tight.mp3,
first word 0.14 s (hook OK); `scripts/refine_words.py 5,9,2,2,4,8,4,8,4,1,5,6`.

## Build
`src/Fool.tsx`: an oblique board on a table (ranks left -> right, white = him on the left, files into the picture, h nearest), 32
code-drawn pieces (the black queen smug, his king worried / shocked, the king tips over), moves as timed events with lifts and resets,
the owl (videos/owl) on the table at the black end; `src/rig.tsx` from videos/trunk.
Shots: 0 A frame 0 he slams f2-f3 then g2-g4 (1, 2) - 1.72 B e7-e5 hops, the queen zooms to h4 (CLACK 2.3), 2.36 close-up: king tips,
BONK 2.56, 2 MOVES - 3.85 C REWIND, FOOL'S MATE - 5.45 D f2-f3 (YOUR MOVES 1) - 6.8 E e7-e5, OPEN, the queen's PATH drawn - 9.0 F
g2-g4 (2) - 10.45 G f2 / g3 glow (GAP), the red line to YOUR KING - 12.6 H the queen slides in, CHECKMATE, he faints backwards (THUD,
dizzy, laugh) - 14.95 I FASTEST MATE, 2 MOVES - 16.75 J pieces fly back, he springs up and slams the f-pawn = frame 0.
CTA 12.75; CommentAsk "Did you ever fall for it?" 15.45-16.67. `check-loop.mjs`: seamless loop, hook OK (27.0), hidden cut (7.5).
Render: renders/foolsmate-1080x1920.mp4 (18.9 s, 60 fps, -21.1 LUFS); pop scan: only the planned cuts, moves and sticker pops.
Thumbnails: his face slammed on the board beside the smug queen: "2 MOVES / YOU LOSE".
