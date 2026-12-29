# chess-trainer — BUILD LOG

**Read this file before changing anything in this repo.** Multiple Claude threads edit
`index.html` at different times. This log is the only shared memory between them.

Fetch it directly:
`https://raw.githubusercontent.com/cory-harelson/chess-trainer/main/BUILD_LOG.md`

---

## RULES (violating these has cost us real work — twice)

1. **Build from the live raw file, never from `git clone`.**
   Always start from
   `https://raw.githubusercontent.com/cory-harelson/chess-trainer/main/index.html`.
   The Cowork/Claude session git proxy serves a *reconstructed* history — same commit
   messages, different SHAs — so a clone can be silently behind or on a parallel
   lineage. On 2026-08-15 a clone reported HEAD `673f6b5` while GitHub's real HEAD was
   `da08a12`.

2. **Verify against the live URL after pushing, not against your local file.**
   `curl https://cory-harelson.github.io/chess-trainer/`, parse `COURSES_DB`, and check
   the course/variation counts and the specific thing you changed. Pages redeploys in
   about a minute. "I wrote the file" is not "it shipped."

3. **Every commit replaces the whole `index.html`.** There is no merge. If your base is
   stale you will silently revert someone else's work. Diff your output against current
   HEAD before committing and confirm you are only adding.

4. **Append an entry to this log in the same commit as any `index.html` change.**

5. **Validate before shipping.** Replay every non-partial line through chess.js /
   python-chess: zero illegal moves, zero non-canonical SANs. Current baseline is
   1,893 lines, 0 errors (`chess` pip package fails to build in the cloud container —
   extract the embedded chess.js from `index.html` and replay with node instead).

---

## CURRENT STATE — 2026-12-29 (rev 40)

- Live: https://cory-harelson.github.io/chess-trainer/
- HEAD: `<this commit>` · `index.html` = 2,022,773 bytes (sha256 93a3c84f…)
- Validation: 4,563 non-partial lines replayed strictly through the embedded chess.js —
  0 illegal moves, 0 non-canonical SANs; 4,595 chapterId refs, all resolving; 32 partials;
  0 duplicate variation ids across courses. Custom-course invariants unchanged from rev 16
  (0 prefix/exact duplicates within the non-Quickstarter chapters AND within the
  Quickstarter itself; every Quickstarter line = its parent's full move list, 30/30,
  `source: "Quickstarter — same line as '<parent>'"`, link identical to parent's).
- Custom course: 213 variations / 11 chapters (Unique Coverage 29), all chapters carry
  `group:"Black Lion"`. The Black Lion course is 332 (its 5 legacy added lines removed).
- **Stockfish in the container: `apt-get install -y stockfish` → `/usr/games/stockfish`
  (SF16); python-chess installs with `pip install chess --break-system-packages
  --only-binary :all:`** (the sdist build fails — the wheel works).

**Courses (9) — ALL use explicit chapter structure:**

| Course | Variations | Chapters |
|---|---|---|
| The Iron English: Botvinnik Variation | 810 | explicit (32) |
| The Black Lion (Simon Williams) | 332 | explicit (29); legacy added lines removed rev 12 |
| Black is Back: Old Benoni | 101 | explicit (12) |
| The Madman's Philidor Defense (James Canty III) | 158 | explicit (10) |
| Lifetime Repertoires: Stonewall Dutch (Simon Williams) | 520 | explicit (27) |
| Cory's Custom Study Lines (all `added:true`, site:"custom") | 213 | explicit (11) |
| Lifetime Repertoires: Philidor Defense (GM Pepe Cuenca) | 1,598 | explicit (60 = the 32 course chapters + 28 `group:"Alternatives"` chapters); 643 lines labelled `| Alternative …` (rev 18), all in the Alternatives group since rev 21 |
| The New Jobava London System (GM Simon Williams, Ginger GM; WHITE; `site:"gingergm"`) | 443 | explicit (36 = 20 course chapters + 16 `group:"Alternatives"` chapters); 374 trainable (254 main + 120 `| Alternative …`, all 120 in the Alternatives group since rev 20) + 69 info |
| Silman's Complete Endgame Course (IM Jeremy Silman, presented by IM Alex Banzea; trained as White OR Black per line) | 420 | explicit (9 = Parts 1-9); 326 trainable + 94 info |

**Features present in `index.html`:**

- **Lines from any position (rev 33):** a variation may carry `fen` (start position), `side` (trained colour when it isn't the
  course's), `ask: [a, b]` (only your moves from ply a to b are asked), `alt: {ply: "Kf5 Kg4"}` (other moves the course accepts:
  never a miss) and `family` (list grouping). All optional; a line without them behaves as before. **Never write a bare
  `new Chess()` for the board: use `newGame()`, and set `startFen` whenever `moveStack` is replaced by another line**
- **Promotion choice (rev 33):** `promoAsk()`, everywhere on the board. It used to be always a queen

- **End-of-line arrows (rev 29):** a variation may carry `end: { a: "Re5c4,Gc8g4", s: "Rg2", t: "the plan" }` (arrows,
  circled squares, a few words; same shorthand as a note). Shown on the line's last position in review and on
  This Position, notes on or off, never while drilling. OUR OWN words and arrows only, never course text

- **Free moves in review + Stockfish (rev 25):** after a drill, `Review moves` lets the pieces move
  (`trReviewMove()`, never scored) with `↩ Return` to the line. `#eng-box` = Stockfish from `engine/`,
  off by default, only on This Position and in review (`engVisible()`), never during a drill

- **Rating of the last move (rev 27):** `#eng-move`, a row in `#eng-box` (Best / Excellent / Good / Inaccuracy /
  Mistake / Miss / Blunder / Only move), only while the engine is on. A course's own move never shows a bad
  rating as its label: it shows "Course move" plus the engine's opinion in words

- **Course notes (rev 23): `💬 Notes` toggle (key A) + `#ann-box` panel + `#ann-svg` board arrows.
  The annotation TEXT IS NOT IN THIS REPO AND MUST NEVER BE** (licensed course material, public
  repo). Each device imports a private "cce-notes" JSON once (Notes ▸ Import notes file…), kept in
  IndexedDB `cce_notes` / store `kv` / key `notes`. Off by default; see the rev 23 entry for the
  toggle rules and the file format. Rev 24: the private file now covers ALL 8 courses (per-line,
  ply-keyed sets + a per-course text table for the chess.com courses and the custom course).
  Rev 34: all 9 courses (Silman added), plus text `pages` listed as READ rows in All Sections, inline diagrams and
  bold in note text, a Bigger/Smaller link on the panel

- Non-chess.com courses (rev 19): `chessLink()` returns `vv.link || course.link || null` when
  `course.site` is set and is not `"chess.com"`, so their lines show no bogus chess.com ↗ link.
  Rev 22: every Jobava line carries a `link` to its Ginger GM library lesson, and
  `linkTitle(href, dflt)` gives gingergm.com links their own tooltip
- Material-count badge: +N pill on the leading player's side of the board, all views
  (`updateMaterialBadges()` at the end of `renderPosition()`; P1/N3/B3/R5/Q9; hidden when equal)
- Line notes + `flag: "skip"` annotations — 15 notes / 13 skip flags: 11 flagged Black Lion
  lines (10 Risky Lion vs 8.b3 + Tame Lion 6.Bg5 #4, rev 15), 3 Stonewall Dutch move-order
  notes (2b, 8...h6 before ...e5, 2 flagged), 1 unflagged Iron English 4E #10 Alt note
- Explicit chapter support — `course.chapters` + per-variation `chapterId` wins over
  the legacy name-pattern heuristic
- Live-session persistence — `visibilitychange` / `pagehide` snapshot to localStorage,
  restored by `trTryRestore()` (carries each line's `removed` flag)
- Trainer session list (rev 16): course link ↗ sits LEFT of the line name, × far right, both
  32px tap targets; removed lines are parked in a "Removed from this session" section at the
  bottom of the list with a `↩ Restore` button (`trRestoreLine()`)
- Mid-line browsing (rev 16): ◀ ▶ |◀ ▶| and the move strip work during a live trainer line,
  bounded to the moves already played (`moveStack` never holds unplayed moves, so nothing
  leaks). Board is read-only while behind live; any board tap snaps back. `trSyncLive()`
  guards every trainer routine that touches `game`; `setStatus()` parks messages while browsing
- Android back-gesture trap — history sentinel + `overscroll-behavior: none`
- SAN canonicalization + `{sloppy: true}` parse fallback in `trApply()`
- Black Lion move order normalized: 46 transposable lines use `3...Nbd7 4.Nf3 e5`.
  The 34 `3...e5 4.dxe5` queen-trade lines keep Simon's original order (they cannot
  transpose) and remain fully trainable.
- All Sections tab = same collapsible hierarchy as the trainer picker (course ▸ chapter
  ▸ name-family ▸ lines, all default-collapsed, search force-expands)
- ↩ Return button (+ Backspace): restores the explored position after clicking into a
  line from the matches panel or All Sections (jumpStack snapshots, explorer tab only)

## CHANGE LOG (newest first)

### 2026-12-29 (rev 40) — bishop on e3: take on d4 and jump to e5 before ...Rg8

**Cory's ask:** "Yes, rook second." After ...g5, with White's pawn on d4 and bishop on c4: ...exd4, ...Ne5, then ...Rg8.
- Same final position, reordered: `9.Be3 #1` and its Quickstarter copy (10.a5 Rg8 b4 exd4 Nxd4 Ne5 Bb3 h5 →
  10.b4 exd4 Nxd4 Ne5 Bb3 Rg8 a5 h5; White's a5 and b4 trade places because b4 is blocked once the bishop is on b3),
  `8.Qe2 #4` (Rg8 a5 exd4 Nxd4 Ne5 Bb3 h5 → exd4 Nxd4 Ne5 Bb3 Rg8 a5 h5).
- `9.Be3 #2` and `8.Qe2 #5` now stop at ...exd4 Bxd4 Ne5. The old filler moves (b4, a5) can't follow ...Ne5: they leave the
  c4 bishop hanging to ...Nxc4, so the rook move has no natural place in the line. The notes say ...Rg8 comes next.
- `8.Be3` ends with ...exd4 where Williams has ...Rg8. It is the same position as 8.Qe2 #4/#5.
- `8.Qe2 #3` (...Rg8, then d5) can't be reordered. It is kept but out of drilling: `info: true` plus `flag: "skip"`. **The flag alone
  is only a strike-through; `info` is what the trainer's pool filters leave out.** To bring it back, set `info` to false.
- Read me BE3 RULE rewritten as three checks: (1) h3 pawn, Nf3, Bc4, no d5 pawn: ...g4. (2) d4 pawn and Bc4: ...exd4, ...Ne5,
  ...Rg8. (3) otherwise ...Nf8. Known exception: 6.dxe5 #3 (...Rg8 first), moves left alone.
- Stockfish 16, d22-23, Black's side: 9.Be3 ...exd4 -1.10, ...Rg8 -1.46; 8.Qe2 ...exd4 -1.06, ...Rg8 -1.28;
  10.b4 ...exd4 -1.00, ...Rg8 -1.57, and White's a5 is the top choice after ...Rg8.
- Names of the three 9.Be3 lines changed with the moves; ids kept. Private notes are keyed by ply and can describe the old order.

Checks: base = live raw rev 39 by SHA-256; only those 9 entries differ; all 4,563 lines replayed, 0 illegal, 0 non-canonical;
Quickstarter line = its parent.

### 2026-12-28 (rev 39) — 4.Be3 with 6.Qd2: ...b5 before ...Qc7

**Cory's ask:** yes to ...b5 first, "provided they're at least roughly the same computer-wise and the other one's not worse and
doesn't trigger some other taxes".
- Custom `4.Be3 #1`, `— overview`, `#7`, `#8`, `#9` and the Quickstarter `4.Be3 — b5! counter`: 6.Qd2 Qc7 7.g4 h6 8.O-O-O (8.h4 in
  #7) b5 → 6.Qd2 b5 7.g4 h6 8.O-O-O (8.h4) Qc7. Same position after move 8, the rest untouched, ids kept.
- **The rule for 4.Be3:** ...c6, then straight to ...b5. #2 to #6 already did this. 6.Qd2 b5 7.Nge2 is now #4/#5.
- Stockfish 16, d20-24, Black's side: 6...b5 -0.30, 6...Qc7 about -0.6. White's best tries after 6...b5: 7.d5 -0.28, 7.Nge2 -0.25,
  7.g4 -0.19, 7.a4 b4 +0.11. After 7.g4 h6: 8.a3 -0.38, 8.O-O-O -0.37, 8.h4 -0.04. No trap found.
- The two `#1` notes give the rule. Private notes are keyed by ply: a note on moves 6-8 can describe the old order.

Checks: base = live raw rev 38 by SHA-256; only those 6 lines differ; all 4,563 lines replayed, 0 illegal, 0 non-canonical;
Quickstarter line = its parent; no position in the 4.Be3 lines has two answers.

### 2026-12-28 (rev 38) — 5.Bg5: kick with ...h6 right after ...c6

**Cory's ask:** why does 5.dxe5 kick the bishop early and 5.Bg5 late? No real reason, so "Yes, move it up", with ...c6 first.
- Custom `5.Bg5` (chapter 4) and the Quickstarter `5.Bg5 — the full Lion storm`: 5.Bg5 c6 6.Bc4 Be7 7.a4 a5 8.O-O Qc7 9.Qe2 h6
  10.Bh4 Nf8 → 5.Bg5 c6 6.Bc4 h6 7.Bh4 Be7 8.a4 a5 9.O-O Qc7 10.Qe2 Nf8. Same position after move 10, the rest untouched, ids kept.
- **The rule for 5.dxe5, 5.Bg5, 5.Bd3, 5.Be2:** when the bishop lands on g5, ...c6 if not played yet, then ...h6 right away.
- Both notes give it, and say to take back on f6 with the queen: 7.Bxf6 Qxf6 +0.1, Nxf6 about -1.5 (Stockfish 16, d22-23,
  Black's side). 6...h6 itself 0.00, so the early kick costs nothing.
- Private notes are keyed by ply: a note on moves 6-10 of these two lines can describe the old order.

Checks: base = live raw rev 37 by SHA-256; only those 2 lines differ; all 4,563 lines replayed, 0 illegal, 0 non-canonical;
Quickstarter line = its parent.

### 2026-12-27 (rev 37) — 5.Bg5: ...c6 first

**Cory's ask:** yes to "switch 5.Bg5 to ...c6 first, in your quick study guide and its full-chapter copy": one order to remember.
**This replaces the older entry below that left 5.Bg5 "NOT swapped … purposeful".**
- Custom `5.Bg5` (chapter 4) and the Quickstarter `5.Bg5 — the full Lion storm`: 5.Bg5 Be7 6.Bc4 c6 → 5.Bg5 c6 6.Bc4 Be7. Same
  position after move 6, the rest untouched, ids kept (so training history stays). Both notes got the cue. Canty's own
  course is untouched.
- If White answers ...c6 with 6.dxe5 dxe5 it is exactly the 5.dxe5 line (same position).
- Stockfish 16, d23-25, Black's side: 5...c6 about -0.35, 5...Be7 about -0.3.
- Private notes are keyed by ply: a note on moves 5-6 of these two lines can describe the old order.

Checks: base = live raw rev 36 by SHA-256; only those 2 lines differ; all 4,563 lines replayed, 0 illegal, 0 non-canonical;
Quickstarter line = its parent.

### 2026-12-25 (rev 36) — a miss flashes a clear red (one colour value)

Seen on the live rev 35: the old half-transparent red (`rgba(212,60,48,.5)`) came out orange-brown on dark squares, too close
to the new amber. `.sq.tr-wrong` is now `rgba(214,38,34,.78)`. Judge flash colours on both square colours in a real browser.

### 2026-12-25 (rev 35) — accepted moves flash amber, not green; quick first moves no longer upset a line (code only)

**Cory's report:** a wrong first move in a Silman line flashed green instead of red.

**Cause:** a really wrong move always flashed red (checked by click and drag, White and Black). The green ones are `alt` moves:
other moves the course accepts (rev 33), 128 of the 326 lines have one on the first move. They used the same green as the
course's own move, and the board then took the move back and played another one.
**Now green = the course's move, red = a miss, amber (`tr-alt`) = works too but isn't the course's move**, with the status line saying
so; the course's move is then shown in blue, like after a miss. Still not counted as a miss. Keep these four apart.

**Found on the way, older than Silman:** in lines where your side moves first, a move made within 450 ms of the line starting
(before "Your move") ran the opponent's step twice: the app then played your next move for you, or got one move out of step.
`trPlayLine()`'s delayed step now does nothing once you have moved. 0 of 24 lines ran right before, all do now.

**Checks:** jsdom, wrong / right / accepted moves on first and second asked move, click and drag, opening and Silman lines: colors as
above; rev 33 flow test 31/31, all 326 drills pass. `COURSES_DB` byte-identical to rev 34.

### 2026-12-24 (rev 34) — Silman's notes: text pages, small diagrams, bigger notes panel (code only)

**Cory's ask:** "get all the explanation and notes into the notes feature in our trainer app" (Silman's endgame course).
**No annotation text is in `index.html` or this log. Keep it that way** (16,941 note texts of all 9 courses checked: 0 in the page).
`COURSES_DB` and chess.js are byte-identical to rev 33.

**The private file** `chess-course-notes-all-9-courses.json` (Cory's Drive, 5.3 MB) = the Dec 11 file, its 8 courses
unchanged, + Silman: 2,520 comments of all 500 entries (0 unplaced), 1,000+ arrows / circles / move marks, 128 diagrams.
Same source and mapping as rev 24 (`GetCourseTrainingForLearning`; pre comment of ply j -> note j, post comment -> note j+1;
`position.nags / arrows / highlights` -> `g` / `a` / `s`, SECONDARY = green, TERTIARY = red, QUATERNARY = yellow).

**Notes file, additions to "cce-notes" v1 (older files stay valid):**
- in any text `**x**` is bold and `[[<board part of a FEN> <w|b|->]]` is a small diagram
  (`-` = the course doesn't say who moves, so no caption);
- a course may carry `pages: [{id, n, ch, cn, b, f, t}]`: entries that are text only, so no line can carry them
  (Silman: 80, the whole Introduction chapter among them). `b` = the line it comes before, '' = the end of its chapter.

**Code:** `annText()` (bold + `annMini()` diagrams, plain HTML, never touches the board or a drill); pages are READ rows in
All Sections where the course has them, tap to open, found by the search box, counted as "18 + 10 to read"; in the
trainer the notes panel links the last page before the line ("Read: …", `annPageFor` / `annOpenPage`; the session stays);
`Bigger / Smaller` on the panel (kept in `cce_notes_v1.tall`); when the note on the previous move is long the panel opens
at the current move's note; a move with only a !/? mark now shows it. Without a notes file nothing changes on screen.
The panel's links are keyboard-reachable buttons (Tab, Enter).
Also fixed: the note before a line's first move was labelled "6… undefined" after that move; an import that starts before the
saved notes have loaded now waits for them instead of replacing them.

**Checks:** jsdom: every note of all 420 lines shows on its own move (2,394 of 2,394), all 80 pages open, 128 diagrams have
64 squares, 500 entries listed; notes stay off while drilling; rev 33 flow test 31/31 and all 326 drills pass again.

### 2026-12-24 (rev 33) — NEW COURSE: Silman's Complete Endgame Course (420 lines), and lines that start from any position

**Cory's ask:** add his new course "so that the different lines are in there so I can train them, and that it's organized in
chapters just like the course".

**Data.** chess.com course `41e74031-a471-4e30-be9d-730d515106df` (slug `…-199399`): 10 chapters, 500 entries, all fetched, 0 errors.
- 326 trainable (135 LESSON + 191 PUZZLE) + 94 info (example games, demonstrations). Parts 1-9: 16, 10, 22, 40, 31, 42, 51, 29, 85.
- Left out (80): 78 pages of pure text (one null move), "Entering the Square of the Pawn" (a null move, then a5) and
  "The Deep Freeze … 1", a diagram without kings. The Introduction chapter is text only, so it has no lines and is not listed.
- Names that occur in several parts carry the part: `Test 3 (Part 4)`. Everything else is the course's own heading.
- Appended LAST (index 8), so paused sessions stay valid. **No course text in the repo**, only moves, positions, headings.

**What endgames needed (code):**
- `fen` + `side`: board, index, explorer, position filter, review, Return, session restore, move numbers and the engine all
  start from the line's own position. 123 lines are trained as Black, with the board turned.
- `alt` (201 lines, 1,112 moves): chess.com lists other moves it accepts ("alternativeMoves"). In an endgame many moves are
  equally right, so playing one is NOT a miss: the app says so, then plays the course's own move and goes on.
- `ask` (79 lines): chess.com stops asking after the key moves and shows the rest; `isLearnable` per ply. Same here.
- Promotion choice: three lines need a bishop or a knight.
- One-move lines (22) are trainable when they have a `fen`; from move 1 the old two-ply minimum stays.
- `DROP_ALT`: two moves on chess.com's accepted list throw the win away (Stockfish 16, depth 50+, dead draw) and are not
  accepted: a8=B+ in Test 6 (Part 5), Bb4 in Bishop and Pawn 4 (Part 7). Course moves themselves are untouched.
- Extraction: `GetCourseTrainingForLearning` gives `startingPosition.fen`, `learnerColor`, `isLearnable`, `alternativeMoves`.
  2 workers, 300 ms gap: 500 lines in about 3 minutes.

**Checks:** base = live raw rev 32 by SHA-256; the other 8 courses are byte-identical. Every ply's position compared with chess.com's
own: 0 differences. Whole DB: 4,563 lines, 0 illegal, 0 non-canonical, 4,595 refs, 0 duplicate ids. All 326 lines played to the end
through the real page code (jsdom), plus misses, re-drill, accepted moves, review with free moves, Return, tab switches, session
restore, position filter, and an older line. Then in a real browser (temporary `preview/` folder, PR #16, removed in this commit).

### 2026-12-24 (rev 32) — 9.Nh4 with 11.Bf1: castle first

**Cory's ask:** two 9.Nh4 lines castled at different times for no reason he could see; "Castle first."
- Custom `9.Nh4 #1`, `#2` and the Quickstarter copy of #1: 11.Bf1 Nh5 12.Nf5 Bxf5 13.exf5 O-O → 11.Bf1 O-O 12.Nf5 Bxf5
  13.exf5 Nh5. Same position after move 13, the rest untouched, the same Canty moves. The Quickstarter note got the cue.
- Stockfish 16, Black's side: about -0.1 to -0.2 either way.
- **Cory's rule for these lines:** the course wins over the computer. Only reorder moves, only to make lines easier to
  remember, only where the order makes little difference, and only after he agrees.
- Private notes are keyed by ply: a note on moves 11-13 of these lines can describe the old order.

Checks: base = main rev 31 by SHA-256; only those 3 lines differ; 4,143 lines, 0 illegal, 0 non-canonical; Quickstarter
line = its parent.

### 2026-12-24 (rev 31) — 2.d3 lines in the normal development order

**Cory's ask:** the 2.d3 lines develop queen, bishop, knight in reverse; "switch it to the normal order, as long as none of
those moves trigger a big problem with the computer."
- Custom `2.d3 #1`, `#2`, `#3` and the Quickstarter copy: 5.Be2 Qc7 6.O-O Be7 7.Nc3 Ngf6 → 5.Be2 Ngf6 6.O-O Be7 7.Nc3 Qc7.
  Same position after move 7, so the rest is untouched. 3...Nd7 stays early: White already has f4 in. The Quickstarter note
  gives the new order. `2.d3 #4`-`#10` (3.Nf3) were already normal. Canty's own course is untouched.
- Stockfish 16, d23-26, Black's side: 5...Ngf6 -0.42 (was 5...Qc7 about -0.7), 6...Be7 -0.44, 7...Qc7 -0.64 = same position as
  before. 6.fxe5 -0.33 and 6.Ng5 +0.12 gain White nothing.
- Private notes are keyed by ply: on a device that has them, a note on moves 5-7 of these lines can describe the old order.

Checks: base = main rev 30 by SHA-256; only those 4 lines differ; 4,143 lines, 0 illegal, 0 non-canonical; Quickstarter
line = its parent.

### 2026-12-24 (rev 30) — eight custom notes corrected (words only, no moves)

**Cory's ask:** "Correct the notes." His point, checked against every custom line: after ...g5, ...Nf8 usually comes
before ...g4 so the c8-bishop can take back on g4.
- **Read me, G4 RULE** (and the end of the BE3 RULE): ...Nf8 first; ...g4 at once only with White's pawn on h3, bishops on
  e3 AND c4 and no pawn on d5, where ...Nf8 loses e5 (dxe5, Nxe5, Bd4). Fits all 11 custom positions with ...g5 in, h3 and
  Nf3: 8.h3 #1 #7 #10 and 6.dxe5 #2 go ...g4; 8.h3 #5 #6, 5.Bd3, 5.d5 #1-#3 and 5.dxe5 #7 go ...Nf8. So 5.Bd3 and 5.d5
  stay as they are (...g4 there is only about half a pawn better).
- **6.dxe5, four notes:** after 7.Bxf7+ White gets a rook and TWO pawns for the two pieces, not one.
- **Quickstarter 2.d3, 4.Be3, 4.f4:** they described moves their line doesn't play.

Checks: base = main rev 29 by SHA-256; only the `note` of those 8 lines differs; 4,143 lines, 0 illegal, 0 non-canonical.

### 2026-12-24 (rev 29) — 9.Be3 (no h3): Canty's ...Nf8 lines replaced, end-of-line arrows

**Cory's ask:** after trying the rev 28 trial section: a couple of arrows at the end showing what we threaten, "and then
replace those other Nf8 Canty lines in the course and Quickstarter".

**Lines (custom course only, 224 → 213):**
- Removed the ten Canty lines `9.Be3 #1`-`#10` (9...Nf8) and their Quickstarter copies `9.Be3 (no h3) — regroup Nf8/Ng6`
  and `9.Be3 + d5 — the regroup holds`. The originals are still in the Madman's Philidor course; the exact custom
  versions are in the rev 28 commit (`bcf2246`).
- The three trial lines moved into chapter 3 with their ids kept (so drill history stays), now `9.Be3 #1`-`#3`. The trial
  chapter is gone. Chapter 3 is renamed `Black Lion 3: Be3 Rook to g8 & b3 Tame`.
- Quickstarter: one new line, `9.Be3 (no h3) — g5, then rook to g8` = `9.Be3 #1`.
- Read me: the BE3 RULE now says g5 first, then rook to g8 (pawn on d4) or ...Nf8 (pawn on d5). It used to say Nf8 first.

**Arrows (code):** `annEnd()` / `annPlusEnd()` feed the existing `annDraw()`; `trPlanHtml()` and `#tr-ov-plan` show the words
under the board and on the "Line complete" card. For these lines only, the card waits 2.6 s so the arrows can be seen, and
stays away if the board was touched meanwhile. Lines without `end` behave exactly as before.

Checks: base = main rev 28 by SHA-256; the other 7 courses unchanged; only the lines above differ. 4,143 lines, 0 illegal,
0 non-canonical, 32 partials, 4,175 refs, 0 duplicate ids; every Quickstarter line = its parent. Real browser at 1250 and
375 px on a copy holding only the custom course: no arrow during the drill, arrows at the end, gone one move back, a line
without `end` unchanged, a run with a miss, This Position, no sideways overflow, no page errors.
A paused session saved before this rev that holds custom lines is dropped on load (line numbers shifted); history is by id.

### 2026-12-24 (rev 28) — trial chapter "Proposed Bishop e3 lines" (data only)

**Cory's ask:** before replacing the 9.Be3 (no h3) lines, add the proposed ones "into a new section" so he can run
through them and see if he likes them. **TRIAL: nothing is replaced.** The ten Canty lines `9.Be3 #1`-`#10` and their
two Quickstarter copies are untouched, so 9.Be3 has two answers in this course until he decides (9...Nf8 / 9...g5).

Added at the end of the custom course (chapter + 3 lines, `added:true`, ids are uuid5, no `link`):
- `10.a5 Rg8, knight takes d4`: 9.Be3 g5 10.a5 Rg8 11.b4 exd4 12.Nxd4 Ne5 13.Bb3 h5 (ends like Risky Lion Theory #14)
- `10.a5 Rg8, bishop takes d4`: … 11.b4 exd4 12.Bxd4 Ne5 (ends like Theory #15)
- `10.d5 Nf8, knight goes around`: 9.Be3 g5 10.d5 Nf8 11.a5 Ng6 12.Nd2 Nf4
- 10.h3 g4 needs no line: same position as `8.h3 #1` / `#7`.

Why: with the rook on h8 and the pawn on d4, 9...g5 and ...Nf8 allow dxe5, Nxe5! and Bd4. ...Rg8 stops it; after d5
it is gone. Stockfish 16, Black's side: Rg8 lines about -1.5, the d5 line about -0.9, Canty's 9...Nf8 about -0.6.
Cory chose this on purpose (simpler, keeps the attack). The "rev 26" drafts on the branch were never agreed or shipped.

**If he approves:** move these into chapter 3, remove `9.Be3 #1`-`#10` and the two Quickstarter copies, add the first
line to the Quickstarter. If not: delete the chapter and its 3 lines.

Checks: base = live raw rev 27 by SHA-256; taking the added text out gives the old `COURSES_DB` back byte for byte;
4,154 lines, 0 illegal, 0 non-canonical, 32 partials, 4,186 refs, 0 duplicate ids. Real browser at 1250 and 375 px on
a copy holding only this course: section shows, all three drills played to the end, 3/3 clean, no page errors.

### 2026-12-24 (rev 27) — Stockfish rates the last move (code only)

(Rev 26 = the Black Lion move-order fixes on branch `claude/project-thread-tg6hn3`, not merged when this shipped.
It changes only the `COURSES_DB` line, which this rev leaves byte-identical.)

**Cory's ask:** with the engine running, say what the last move was, like Chess.com: good, bad, mistake,
blunder, miss, excellent. Miss = a chance passed up that doesn't hurt you; blunder = hurts your own position.

**Rules (`engGrade()`, pure, also at `CCE.engine.grade`):** scores become winning chances 0-1 for the side that
moved (Lichess's published curve, capped at ±10 pawns, a mate = the cap). Rating = chances given away against the
best move, with the limits in Chess.com's help article (8572705): < 0.02 Excellent, < 0.05 Good, < 0.10
Inaccuracy, < 0.20 Mistake, else Blunder; Best = Stockfish's first choice. Not used: Brilliant, Great, Tricky, Book.
- **Miss:** gave away ≥ 0.10, but the mover is < 0.10 worse off than before the opponent's last move (so the
  opponent had just handed something over). Needs a third position, searched only for such moves.
  Also: a mate in ≤ 5 missed while still winning.
- Still clearly winning (≥ 0.75, about +3) is at most a Mistake. Walking into a mate in ≤ 5 is at least an
  Inaccuracy, even when already lost.
- **Course moves:** courses choose some moves on purpose that the engine dislikes. For a move the course teaches
  (`engCourseMove()` = 'mine') an Inaccuracy or worse reads `Course move · engine: mistake, prefers …`. The other
  side's moves keep the plain rating plus "in the course line".

**When it shows:** `engNext()` decides what to search: board, quick look (depth 14 or 2 s) → position before,
quick look → board, full search (as before: depth 20 or 6 s) → position before, full search. Stepping forward
skips the "before" searches, they are already known. The rating waits for depth 14 on both and a clear margin
from the Good/Inaccuracy/Mistake/Blunder limits, otherwise for both full searches; those may correct it once,
then it is kept in `engRated`. Until then the row says "Rating 11… Nf8…". Engine off = none of this runs.

**Checks:** base = live raw rev 25 by SHA-256; `COURSES_DB` and chess.js byte-identical. Rules: 19 cases, each for
White and Black. In a real browser with the real engine: 20 known positions (mates given, missed and allowed,
queens hung, taken and ignored, for both colours, stalemate, long won/lost). 57 random course positions: of the 44
rated after the quick look, 43 kept their rating after the full search (counting Best/Excellent/Good as one).
Drill at 1250 and 375 px, walk through lines at 1250 and 360 px: engine absent during the drill, no engine file requested before it is
switched on, the box keeps its height, no sideways overflow, no rating changed twice.
(A local browser does work in the container: npm `@sparticuz/chromium` + the global `playwright`.)

### 2026-12-22 (rev 25) — Free moves in review, and Stockfish in review + This Position

**Cory's ask:** after a drill, "Review moves" only stepped back and forward. Be able to move the
pieces there ("what if this, what if that"), with a Return button back to the position on the line;
if it's easy, a chess engine there and on This Position, without making the site slow.

**Free moves in review (code in `index.html`; `COURSES_DB` and chess.js byte-identical to rev 24):**
- `tryMove()` / `playSan()` hand over to `trReviewMove()` when `play.review`. `play.line` = the line's
  own SANs (set by `trReviewBoard()`); `play.branch = {at}` while tried moves are on the board, and
  `moveStack` = the line up to ply `at` + the tried moves (orange in the move strip).
- ◀ ▶ walk through the tried moves. A different move from an EARLIER position on the line moves the
  branch point there. Playing the line's own move rejoins the line.
- `↩ Return` (same button as the explorer's; Backspace too): `goReturn()` picks `trReturnToLine()` or
  `popJump()`. It restores the whole line at exactly ply `at`. On phones the row stays one line.
- **Never scored:** `trUserMove()` is still the only scoring path and never runs in review.
- Course notes are hidden while off the line: ply-keyed notes would describe the wrong position.

**Engine (`engine/`, GPL-3, see `engine/README.md`):** Stockfish 19 lite single-threaded in a Web
Worker, 3 lines, stops at depth 20 or 6 s. Rating is always from White's side; a tap on a top move plays it.
- `engVisible()` is the ONE gate: the This Position tab, or a finished line in review with the overlay
  closed. **Never while a line is being drilled. Keep it that way.**
- Off by default; the choice is kept (`cce_engine_v1`). Nothing in `engine/` is requested until it is
  on, and when left on from an earlier visit it waits for the first move. It stops when out of view or
  the tab is hidden, and the worker is dropped after a minute unused.
- `sw.js`: `/engine/` files are cache-first after first use (one download, works offline), and are not in
  `ASSETS`. **Upgrade = new file names**, or devices keep the old engine.
- Gotcha: when time runs out Stockfish ends on an unfinished depth whose first line may be only a
  `lowerbound`/`upperbound`; `engLine()` shows a depth only once all its lines are in.

**Checks:** base = live raw rev 24 by SHA-256; `node --check` clean; whole DB 8 courses, 4,151 lines, 0
illegal, 0 non-canonical, 32 partials, 4,183 refs. Real browser at 1250, 375 and 360 px, a White and a
Black course: engine absent during the drill, free moves by tap and by drag, en passant, castling,
promotion, moving on a flipped board, Return, session + stats unchanged after all of it, notes panel,
back gesture. First-load transfer 337 KB before, 342 KB
after, no engine file requested; time to ready the same within noise (dominated by `buildIndex()`).
(Tested as a temporary `preview/` folder on Pages, PRs #7 and #8, removed in this commit.)

### 2026-12-11 (rev 24) — Notes for ALL courses: per-line sets, text table, explorer grouping (code only)

**Cory's ask:** the Notes panel (rev 23) for every course, not only Jobava.

**The separate file stays, for every course.** It was never a Ginger GM setting: the chess.com
courses are paid, copyrighted text too, and this repo + site are public. **No annotation text is
in `index.html` or this log — keep it that way.** One combined private file now holds all 8
courses (`chess-course-notes.json` in Cory's desktop folder, ~4.6 MB); each device imports it
once (Notes ▸ Import notes file…; importing replaces a course's earlier notes).

**Where the chess.com text comes from:** `CoursesTrainingService/GetCourseTrainingForLearning`
(body `{variationId, learningSessionId}`) returns, per ply, `preComment`, `postComment` and
`alternativeMoves` next to the SAN/FEN. Any valid `learningSessionId` works for every course
(capture one from the page's own call; a call without it 500s). Comments are token JSON:
`{data:[{key:"C" text | "S" move | "V" nested variation (val = tokens, line bool) | "M" text}]}`
with HTML and `@@SANStart@@ / @@StartBracket@@ / @@StartFEN@@…@@EndFEN@@` markers inside.
Fetch: fetch-patch for the auth headers as in rev 17, ids read in-page from the live
`index.html`, **2 serial workers with a 300 ms gap ≈ 2.9 req/s — 3,519 lines in 20 min, 0 errors,
0 × 429** (worker-thread timers so a background tab is not throttled). Raw export: in-page Blob
download (26.8 MB, with Cory's OK), kept in his folder under `_notes-private/`.

**Notes file, additions to "cce-notes" v1 (rev 23 format still valid — Jobava is unchanged):**
- a set with `ply:1` keys its notes by ply count (`"0"` = before move 1, `"n"` = after n moves)
  instead of by SAN path; chess.com sets are keyed by variation id (one set per line);
- a note's `t` may be a number = index into the course's `texts` table (the same comment
  repeats across lines that share their first moves: 17,903 distinct texts for 48,573 notes);
- `m` = other moves the course has at that point (chess.com `alternativeMoves`).
- Mapping (`_tools/notes-viewer/build_notes.py`): the post comment of chess.com ply j goes to the
  app ply with the same position (the app re-ordered 46 Black Lion lines and canonicalized SANs),
  the pre comment to the ply before it. 1 comment in 44,177 could not be placed (a null-move
  intro). **Every line of the six chess.com courses has text notes (3,519/3,519); 3,270 have one
  on their last move.** Custom course: each move borrows the comment a source course gives the
  same move in the same position — 221/221 lines covered.

**Code (COURSES_DB and chess.js byte-identical to rev 23):** `annRaw()` / `annGet()` resolve
path- or ply-keyed notes and the text table; note text keeps line breaks; "Other course moves
here: …" line for `m`; the explorer groups identical comments across lines, ranks them by how
many lines share them and labels each "<course> · <line> (+N more lines)" (max 6).
**Fixed a rev 23 regression:** `white-space: nowrap` on the move chips stopped the move list
from wrapping on phones (the page became wider than the screen on long lines); chips are now
inline-blocks, which wrap between moves and still never break inside "O-O".

**Checks:** base = live raw rev 23 by SHA-256; `node --check` clean; whole DB 8 courses, 4,151
lines, 0 illegal, 0 non-canonical, 32 partials, 4,183 refs. Rendered locally with the combined
file: import 57 ms, notes present after reload; drills in Black Lion, Old Benoni, Philidor
Defense and the custom course start with notes off, show the right note mid-line and at the end;
Jobava notes + arrows unchanged; explorer after 1.e4 d6 2.d4 Nf6 3.Nc3 e5 leads with the
Philidor Defense comment shared by 73 lines; phone 375 px: 59-ply line wraps to 8 rows, no
horizontal overflow. No annotation text in the built file (17,900 texts checked).

### 2026-12-10 (rev 23) — Course notes inside the app: Notes toggle, notes panel, board arrows (code only)

**Cory's ask:** Ginger GM's site makes the annotations awkward to read, so show the course's own
annotation inside the trainer: a quick toggle that does not leave the screen or disturb the
position, OFF by default (it can give hints), usable mid-line ("why this move?") and at the end
of a line ("what is the plan from here?"). Jobava first; other courses later.

**The licence constraint decides the design.** The annotation text is licensed material and this
repo + the Pages site are public, so **no annotation text is in `index.html`, BUILD_LOG or
anywhere in the repo — keep it that way.** The app ships only the viewer. The text lives in a
private notes file on Cory's PC (`jobava-london-notes.json` in his desktop project folder,
generated by `_tools/jobava-builder/extract_notes.py` from the 55 PGNs) which each device imports
once; the app keeps it in IndexedDB (`cce_notes` → store `kv` → key `notes`). Removing it is one
link in the panel.

**Notes file format ("cce-notes" v1, generic — any course can use it):**
`{format:"cce-notes", version:1, courses:{<course id>:{name, sets:{<set key>:{title, notes:{<path>:note}}}}}}`
- set key: a variation id, else the trailing number of the line's `link` (Jobava: lesson/PGN
  number 1-55), else `*` (`annSetFor()` tries them in that order).
- path: the line's SAN moves up to and including the annotated move, joined by spaces
  (`''` = before move 1).
- note: `t` text · `g` move glyph · `e` evaluation · `a` arrows `"Gd1h5,…"` · `s` circled squares
  `"Rf7,…"` · `x` [alternatives to this move that the course mentions but the app does not drill,
  as movetext with `{comments}`] · `c` continuation past the end of the drill line (movetext).
- Jobava file: 55 sets, 1,714 annotated positions (515 with text, 1,021 with arrows/squares,
  358 non-drilled alternatives, 5 continuations); every prefix of all 443 lines resolves in its
  lesson's PGN tree (0 missing); 425 of 443 lines have at least one text note on their path.

**What shipped (code only; `COURSES_DB` and chess.js byte-identical to rev 22):**
- `💬 Notes` button in the board controls (key `A`). A small dot on it means the position on the
  board has a text note. Toggle rules (`annVisible()` / `annToggle()`):
  - **While drilling a line notes are OFF** unless switched on for that line; `trPlayLine()`
    resets `annLineOn`, so notes never carry into the next line.
  - **At the end of a line (review)** they follow a sticky preference: switch them on (or off)
    there once and every later line's review opens the same way (`cce_notes_v1.review`).
  - Outside a session (This Position / All Sections / picker) the toggle is its own sticky
    preference (`cce_notes_v1.explore`) and the panel shows the note of every annotated lesson
    that reaches the position (max 6, labelled by lesson title) — step with ◀ ▶ to read a line.
  - Toggling never touches `game`, `moveStack`, `play` or the timers.
- `#ann-box` under the controls: in the trainer the note on the last move plus the one before it
  (your move's "why" and the reply), with the non-drilled alternatives ("Instead: …") and, at a
  line's end, "The course goes on: …". `#ann-svg` over the board draws the lesson's arrows and
  circled squares for the last move (orientation-aware; hidden when notes are off).
- No notes on the device → the panel explains and offers `Import notes file…` (hidden file
  input, `annImportText()`); files that are not `cce-notes` are rejected with a message.
- Phone layout: the panel has a fixed height (132 px) and takes the place of the FEN row (and,
  while drilling, the move list) so the trainer below does not jump; the button is icon-only.
  Also fixed there: `#controls` could grow wider than the screen (now capped + one row), and a
  castling move could break at its hyphen in the move list and overflow sideways.
- Debug API: `CCE.notes.toggle() / visible() / importText(json, cb) / data() / collect()`.

**Checks:** base = live raw rev 22 by SHA-256; DB span and chess.js identical; `node --check`
clean; whole DB 8 courses, 4,151 lines, 0 illegal, 0 non-canonical, 32 partials, 4,183 refs.
Rendered locally (desktop 1280 and phone 375): empty state → import → notes persist across a
reload; drill of two ch. 6.1 lines: off at start, on mid-line leaves FEN/ply unchanged, review
shows the end-of-line note, next line starts off, sticky review preference saved; a paused
session restores with notes off; another course's line shows the "no notes for <course>" prompt;
arrows mirror correctly when the board is flipped; bad file rejected; remove + re-import work;
no horizontal overflow at 375 px. No annotation text in the built file (grep).

### 2026-12-10 (rev 22) — Jobava London: every line links to its Ginger GM library lesson (↗)

**Cory's ask:** the course was bought on Ginger GM, so give its lines links that work like the
chess.com ones; he is logged in at https://gingergm.com/library/new-jobava-london-system/.

**What the site offers (read in his Chrome):** one player page with a 55-item playlist (video +
board + PGN per item). Selecting item N sets the URL to
`https://gingergm.com/library/new-jobava-london-system/new_jobava_london_<N>` — checked for all
55 by clicking through the list, and a direct load of `…_38` opens "38 of 55". Item N = PGN file
N of the download (same titles/order). **There is no per-line or per-move deep link** (unlike
chess.com's `?move=`), so a link opens the LESSON the line comes from, not the exact position.

**What shipped:**
- All 443 Jobava variations got `link` = the lesson URL of the PGN file the line was built from:
  theory lines → that chapter's theory lesson (alternatives included, e.g. ch. 5.1 → 34), Common
  Ideas / Intro / What's New lines → their own idea lesson (1–15), model games → their own game
  lesson. Course object got `link` = the library URL. Nothing else in the course changed
  (ids, names, moves, notes, chapters identical; `build.py` now emits the links).
- Code (4 small edits): new `linkTitle(href, dflt)`; the three ↗ tooltips (explorer match row,
  trainer current line, session summary) use it, so Ginger GM links read "Open this lesson on
  Ginger GM (video + board)" instead of "…on chess.com". chess.com links unchanged.
- The links need a Ginger GM login in that browser (the library is behind his account).

**Checks:** course JSON differs from rev 20's only by the added `link` fields; DB span replaced
in place on the rev 21 base, rest of the DB identical; code diff = the 4 edits above;
`node --check` clean; whole DB 8 courses, 4,151 lines, 0 illegal, 0 non-canonical, 32 partials,
4,183 refs, 0 bad, 0 duplicate ids. Rendered locally: after 1.d4 d5 2.Nc3 Nf6 3.Bf4 g6 4.e3 Bg7
5.h4 h5 the 26 match rows link to lessons 37 (6) and 38 (20) with the new tooltip.
**Live check was by SHA-256 only:** Cory had a live trainer session in his Chrome profile (it
restored itself when the live page was opened there), so the live app was not opened again to
avoid touching it. Jobava variation order is unchanged in this rev, so that session survives.

### 2026-12-10 (rev 21) — Philidor Defense: all 643 Alternative lines moved into an "Alternatives" subsection

**Cory's ask:** same as rev 20, for the Philidor Defense course ("Yes, do Philidor").

**What shipped (data only — app code byte-identical to rev 19/20):**
- The 643 `| Alternative …` lines (603 trainable + 40 info) now sit in 28 new chapters named
  `Alternatives: <original chapter name>` with `group:"Alternatives"`, appended after all main
  lines. Picker: the main chapters (900 trainable), then one **Alternatives** header (0/603)
  with a chapter per source chapter. Course ✓ → 1503, Alternatives ✗ → 900 (tested in the
  rendered picker).
- **Only `chapterId` and physical order changed.** Variation ids, names, moves, notes, info
  flags identical for all 1,598 lines (chess.com ↗ links use course id + variation id, so they
  are unaffected). Main lines keep their relative order; alternatives keep theirs.
- The 32 original chapters stay in `chapters` with their chess.com ids, in order, even the ones
  left EMPTY (Block 1: Open Philidor and ch. 12–16 — the whole Open Philidor block is
  Alternative — plus nothing else); empty chapters never render. So the main list runs
  1–11, then 17–26 (+ Block 2 and Model Games when info lines are included).
- New chapter ids: uuid5(course id, `chapter|alt|<original chapter id>`).
- Done by `_tools/alt-chapters/split_alternatives.py <base.html> <sha256> <course id> <out.html>`
  (desktop folder): generic, idempotent, replaces only that course's JSON span (asserts the span
  round-trips byte-identically first). **After re-running the rev 18 labeller to flip a branch,
  re-run this script** — it puts every line in the main or Alternatives chapter its current name
  calls for.
- Side effect: every Philidor variation index shifted, so a paused live session containing
  Philidor lines is dropped on next load (`trTryRestore` checks `vid` at the stored index and
  discards the snapshot on mismatch — by design). Stats and selections are keyed by id and survive.

**Checks:** other 7 courses byte-identical; everything outside the course span identical; 643
lines moved, 0 non-alternative lines moved; script idempotent. Whole DB: 8 courses, 4,151 lines,
0 illegal, 0 non-canonical, 32 partials, 4,183 refs, 0 bad, 0 duplicate ids. Rendered picker read
locally and on the live site.

### 2026-12-10 (rev 20) — Jobava London: all Alternative lines moved into their own "Alternatives" subsection

**Cory's ask:** put the alternatives in their own subsection so it is easy to unselect them all
when setting up training.

**What shipped (data only — the app code is byte-identical to rev 19):**
- The 120 `| Alternative …` lines left their course chapters and now live in 16 new chapters
  named `Alternatives: <original chapter name>` carrying `group:"Alternatives"`. The picker and
  All Sections already render a chapter `group` as an extra collapsible level (built for the
  custom course's "Black Lion"), so the course now reads: the main chapters (ungrouped, 254
  trainable) and then one **Alternatives** header (0/120) holding a chapter per source chapter.
  One checkbox on that header selects/unselects every alternative: course ✓ → 374, Alternatives
  ✗ → 254 (tested in the rendered picker).
- Alt chapters are appended AFTER all main chapters (chapters render in first-appearance order;
  ungrouped chapters all collect ahead of the group). Chapter ids: uuid5(course id,
  `chapter|alt|<key>`).
- **Variation ids unchanged for all 443 lines** (ids still derive from the ORIGINAL chapter key +
  moves), so stats survive. Moves, info flags and notes unchanged. 86 lines renamed: main and
  alternative lines of a family are now numbered separately (`X #1…` in the main chapter,
  `X #1… | Alternative …` in the Alternatives chapter) so neither side has number gaps.
- Chapter 5.1 (3...c5 4.e3) is all-Alternative: its main chapter keeps only its 2 model games
  (info), the 26 lines are under Alternatives. The Bonus 1.Nc3 chapter's 2 lines are both
  `| Alternative 1.Nc3`, so it exists only under Alternatives (the empty main shell is not emitted).
- 36 chapters now (20 with main/info lines + 16 Alternatives). Course JSON span replaced in
  place, located by course id (`_tools/jobava-builder/integrate2.py`); everything outside the
  span byte-identical to rev 19.

**Checks:** course alone 443/443 legal + canonical, 443 refs resolve; invariants: 254 main
trainable, 876 positions, 0 with two main White moves; 120 alt lines, 0 problems; 0 duplicate
names; chapter order = first appearance. Whole DB: 8 courses, 4,151 lines, 0 illegal, 0
non-canonical, 32 partials, 4,183 refs, 0 bad, 0 duplicate ids. Rendered picker read locally and
on the live site.

(The Philidor Defense course got the same treatment in rev 21.)

### 2026-12-10 (rev 19) — NEW COURSE: The New Jobava London System (GM Simon Williams, Ginger GM) — 443 lines, WHITE

**Cory's ask:** set up his new White course in the trainer; copy the course's own sections if it
has them. Source: a Ginger GM download (zip on his PC: 55 videos + 55 PGNs, one annotated game
tree per video). **Not a chess.com course** — no course/variation URLs exist.

**What shipped:**
- Course appended LAST (index 7; snapshots store course indexes), id
  `5db2d000-e7ba-4b29-8bef-fe972adfd9ea`, `color:"white"`, `site:"gingergm"`.
  **Moves only — none of the PGN annotation text is in the repo** (the download's licence
  forbids redistribution; notes on lines are our own words).
- **21 chapters mirroring the course's own order:** Introduction & Overview · Common Ideas (the 10
  ideas + "played together") · What's New Since the First Course · Chapters 1–15 incl. 5.1 and
  6.1 (same titles as the course) · Bonus: Secret Weapon 1.Nc3. Each chapter's model games sit
  in it as `Model Game #N | White vs Black (year)` info lines (the course puts a chapter's model
  games BEFORE its theory video — files 16-18 belong to Chapter 1, etc.).
- **443 variations = 374 trainable + 69 info.** Every root-to-leaf path of a PGN tree is a line.
  Info = model games (22, full game, main line only), Introduction/Overview, What's New, and any
  Common Ideas line that plays a non-repertoire White move (old 4.e3 order, plain-London 2.Bf4
  demos) — those carry a note naming the repertoire move.
- **ONE main White move per position** (rev 18 convention): 254 unlabelled trainable lines,
  0 positions where two of them disagree. 120 trainable lines are
  `<name> | Alternative N.move[, …]` + the standard note. Main = the PGN's first move at each
  White branch point, theory chapters in course order, plus these calls:
  - 3...c5: **4.e4 (ch. 5) main, all of ch. 5.1 (4.e3) Alternative** — the course's own words.
  - 3...g6 4.e3 Bg7 5.h4 h5 6.Nf3 O-O: **7.Ne5 main** (ch. 6.1's dedicated main line); 7.Be2
    (ch. 6's first move), 7.Qd2 and 7.Nb5 ("our suggested safe way") are Alternatives.
  - ch. 5, 9...g6 10.Nf3 Bg7: **11.Qe3 main**; the PGN's first move 11.Be2 is "how Niemann
    lost" and is dropped.
  - 3...a6 4.e3 e6: 5.h4 main; 5.Bd3 (safe) and 5.g4 (old) are Alternative blocks.
  - Bonus 1.Nc3 is `| Alternative 1.Nc3` (start position's main move is 1.d4).
- **Dropped on purpose:** White moves marked ?/?!/?? (14) and bare one-move White asides (89);
  the author's own blunder game (6.1, 8.dxc5); a corrupted PGN fragment in ch. 11 (comment text
  parsed as moves, 6.Bc5); Slav/Scotch move-order asides (2.c4, 1.e4); and 43 theory lines whose
  every White decision is already drilled by another kept line (Black-move stubs and
  transposition duplicates, compared by position). 3 full-game dumps (>60 plies) are cut at
  move 20 with a note. Common Idea 10 starts from a FEN in the PGN; it is rebuilt from the
  ch. 4 move order (…5.dxc5 Nc6 6.Nf3 e6) and is info (6.Nf3 is not the main 6.a3).
- Line names are the Black defence that defines the family, e.g. `4...Na6 5.e3 c6 6.Nc3 Nc7 #2`;
  families of more than 8 lines split at Black's next choice. Names are unique course-wide.
- **Code (1 line):** `chessLink()` no longer builds a chess.com URL for a course whose `site`
  is not `"chess.com"` (returns `vv.link || course.link || null`).
- Variation ids are uuid5(course id, chapter + moves) — **re-running the builder keeps ids**
  (training stats) as long as a line's moves and chapter don't change.

**How it was built / how to change it:** `_tools/jobava-builder/` in Cory's desktop folder
(`build.py`, `jb_common.py`, `integrate.py`, `validate.js`, `invariants.py`, the 55 PGNs).
`REORDER` / `DROP` at the top of `build.py` are the manual decisions above. To flip a main
move, edit those and re-run — never hand-edit names.

**Validation:** 4,151 non-partial lines, 0 illegal, 0 non-canonical (new course: 443/443);
4,183 chapter refs resolve; 0 duplicate ids; `node --check` clean; diff vs rev 18 = the DB
line (purely appended) + the one `chessLink` line. Browser: picker shows the course with its
chapters and families; a drill as White (incl. a deliberate miss → re-drill) behaves normally.

### 2026-12-02 (rev 18) — Philidor Defense (Cuenca): 643 lines labelled "| Alternative N...move" so every position has ONE main answer

**Cory's report:** the course often shows two different Black moves from the same position
(his example: "Philidor endgame with 7.f3 #1" plays 10...Nc6, every later line 10...Nbd7), so
in drills he can't know which one a line wants. Ask: mark the non-recommended ones like the
Benoni's `| Alternative …` names so he can pull them out of the stack.

**What shipped (data only — names + notes; no moves, ids, order or code changed):**
- Found every position where two TRAINABLE Philidor lines give Black different moves
  (posKey = placement+turn+castling): **79 branch points**. Each got one MAIN move.
- Every line playing a non-main move at any branch point is renamed
  `<name> | Alternative <N...san>[, <N...san>…]` (all its deviations, in move order) and gets
  a `note` ("ALTERNATIVE line — … Main repertoire plays X; this line plays Y."). **603
  trainable + 40 info lines = 643.** `trGkey` strips `| …`, so picker families are unchanged.
- **Residual check: 0 positions left where two unlabelled trainable lines disagree.**
- Biggest call: **4.Nf3 → 4...Nbd7 (Closed Philidor, chapters 17-26) is MAIN; 4...exd4 (Open
  Philidor, chapters 12-16, 383 trainable lines) is labelled Alternative.** Basis: Pepe's
  intro calls 4...Nbd7 his favourite / career-long line and says the two blocks are
  either-or; it also matches Cory's Black Lion repertoire. Lines inside the Open block that
  also take a second-choice move list both (e.g. `… | Alternative 4...exd4, 7...d5`).
- How MAIN was chosen, in order: (1) chess.com's own ALTERNATIVE variation type (31 branch
  points: one side all-ALTERNATIVE); (2) Pepe's comment at the branch — first vs second
  recommendation, "main line", "best move" (29); (3) no stated preference → more lines (13);
  (4) still tied → shown first (6). The full 79-row table with the reason for each is in the
  desktop folder: `philidor-alternatives.md` (NOT in this repo — it paraphrases course text).
- 7 lines chess.com types ALTERNATIVE were left unlabelled: they only differ from other
  lines at WHITE's moves, so Black never has two answers there.
- Variation `type` (LESSON/ALTERNATIVE/INFORMATIONAL) is not stored in the DB; it lives in
  the scrape. Re-derive from `GetCourseLearningSession` if needed.

**To flip a decision later:** rerun the labeller from the UNLABELLED names (strip
`\s*\|\s*Alternative.*$` and the notes starting "ALTERNATIVE line") with the changed main move;
don't hand-edit — one branch point can touch hundreds of names.

**Extraction gotcha UPDATE:** the courses JWT lives ~30 min and the SPA does NOT refresh it
(a long in-page scrape dies with 401 "Expired JWT Token"). Fix without losing in-page state:
open a second chess.com tab, patch `fetch` there, click a lesson, and `BroadcastChannel` the
fresh headers to the working tab. Comments (`preComment`/`postComment`, JSON `data[].val`,
some vals are non-string arrow/highlight objects) come with `GetCourseTrainingForLearning`.

Base verified by SHA-256 before the splice (4268bee5…, rule #1). Splice = the Philidor
course's JSON span only (located by its course-id marker; span round-trips exactly);
courses 1-6 and all code byte-identical. Validation: 3,708 non-partial strict replay clean
(0 illegal, 0 non-canonical); 3,740 chapterId refs resolve; 0 duplicate ids; `node --check`
OK. UI (local): picker chapter 11 shows `… 7.f3 #1 | Alternative 10...Nc6` inside the
"Philidor endgame with 7.f3" family (0/8); trainer header + session list show the label.

### 2026-11-30 (rev 17) — NEW COURSE: Lifetime Repertoires: Philidor Defense (GM Pepe Cuenca, 1,598 lines)

Cory bought the course on chess.com (`/courses/train/lifetime-repertoires-philidor-defense-67961`,
course uuid `3acdc24e-e4c8-4721-8b63-da65dbb72dca`) and asked for it as a new section with
the author's chapters. Appended as the 7th course (index 6, AFTER the custom course, so
live-session snapshots — which store course *indexes* — stay valid). Purely additive splice:
the old `COURSES_DB` text up to its closing `]};` is byte-identical; nothing else in the
file changed. Courses 1-6 untouched.

- 1,599 `lessonsHeaders` / 33 chapters from `GetCourseLearningSession`; every line from
  `GetCourseTrainingForLearning`. 1,409 LESSON + 94 ALTERNATIVE (trainable) + 96
  INFORMATIONAL (`info:true`). All start from the initial position (0 partials).
- Dropped 1: "Introduction to the Philidor Defense" (video-only, its single ply is a null
  move `--`), so the Introduction chapter is gone → **32 chapters**, in chess.com order,
  contiguous. "Block 1: Open Philidor" / "Block 2: Closed Philidor" are author-made
  one-line divider chapters (Block 2's line is info, so it hides with info lines off, as
  does Model Games — 16 info games).
- Every ply's FEN compared to chess.com's own per-ply FEN — 0 mismatches. 54 SANs
  canonicalized: 31× `Nbd7`→`Nd7`, 9× `Nce2`→`Ne2`, 6× `Nge2`→`Ne2` (over-disambiguated),
  8× missing mate suffix (`Rxf1`→`Rxf1#` etc.).

**Extraction gotcha UPDATE (2026-11-30):** cookie-only auth on the courses RPC now returns
401 "JWT Token not found". What works: patch `window.fetch` in the chess.com tab, click any
lesson (the SPA keeps the patch), and reuse the captured request headers (they include
`authorization`) for all RPC calls in-page. Course uuid comes from
`CoursesDashboardService/GetCourseList` (`{}` body). **Cloudflare 429s at 6-way
concurrency** — serialize with ~700 ms spacing (~1.2 req/s; 1,599 lines ≈ 22 min, 0
errors). Export: in-page Blob download of the raw JSON (4.4 MB), with Cory's OK.

Validation: 3,708 non-partial strict replay clean (0 illegal, 0 non-canonical); 3,740
chapterId refs resolve; 0 duplicate ids; `node --check` on the app script OK. UI (local):
picker shows 7 courses, Philidor Defense 0/1503 with all 30 non-info chapter rows in order;
All Sections lists it (1598); drill smoke test "Philidor Shirov 5.g4 #1" played clean to
the review card.

### 2026-09-21 (rev 16) — session-list tap targets, restore removed lines, mid-line ◀ ▶ browsing

**Cory's report (mobile):** the ↗ course link and the × remove button sat side by side and
were tiny — a mis-tap on × dropped a line from the session with no way back. Separately, when
he gets interrupted mid-line he loses track of how he got to the position and wanted ◀ ▶ to
work — but only up to the current move, never past it.

**Changes (UI only — `window.COURSES_DB` byte-identical to rev 15, 0 data edits):**

1. **Row layout** (`renderLineList`, CSS `.tr-line .rm` / `.tr-line a.golink.sm`): ↗ moved
   to the LEFT of the line name (after the status icon); × stays far right with `margin-left:
   14px`. Both are now 32×32 flex-centered tap targets. Row padding tightened to
   `2px 9px 2px 6px` so rows don't grow.
2. **Restore removed lines** (`trRestoreLine(i)`): removed lines render in a dashed-rule
   section "Removed from this session (N)" at the bottom of `#tr-linelist`, struck-through,
   with a `↩ Restore` button. Restore clears `L.removed`, pushes an unpassed line onto the end
   of `queue` (unless already in queue/failedNext/on the board), re-calls `trShowOverlay` if
   sitting on a review so "Finish session" flips back to "Next line", and `trSnapSave()`s.
   If `play` is null (deck momentarily empty) it kicks `trAdvance` via `later()` — the token
   guard prevents a double-advance. Removing the LAST active line still finishes the session
   (summary, not restorable) — accepted; the summary already counts removed lines.
   `trRemoveLine`'s status now says the line can be restored from the bottom of the list.
3. **Mid-line browsing** (`goTo`, `setStatus`, new `trBrowseEnd`/`trSyncLive`):
   - `goTo` no longer returns early during a live line; it clamps to `[0, moveStack.length]`
     as before. Because `trApply` only ever pushes moves as they are played, `moveStack.length`
     IS the live position — there is nothing past it to reveal.
   - Leaving live saves the current `#tr-status` into `play.browsing` and shows
     "◀ Looking back at N… — tap the board or ▶| to return to your move" (forced write).
     While browsing, `setStatus()` parks new trainer messages into `play.browsing` instead of
     the DOM; `trBrowseEnd()` delivers the latest one when you return. So an opponent move or
     "Your move" prompt that fires mid-browse is never lost or stale.
   - `trSyncLive()` rebuilds `game` from `moveStack` if `ptr !== moveStack.length` and ends
     browsing. Called at the top of `trApply`, `trRedrillNext`, `trWalkForward.step`,
     `trLineDone`, the hint handler, and `trUserMove` (which returns false there — a tap while
     browsing only snaps back, it never moves). Board `pointerdown` also snaps back before
     selecting a piece so `showLegalTargets` never runs on a stale position.
   - `trPlayLine` initialises `browsing: null`; `trResume` clears it so a parked status can't
     leak across a tab switch.

**Verification:** node `--check` on all 3 inline scripts; jsdom behavioural test (Madman's
Philidor lines, black to move): 24/24 — step back/forward/Home, cannot pass live, board tap
snaps back with no move, status save/park/restore, `trApply` mid-browse syncs first,
remove → queue shrinks → removed section renders → restore → queue restored, removing the
current line advances and is restorable, snapshot carries `removed`. `COURSES_DB` line
diffed byte-equal to rev 15. Shipped from a mobile session (no Chrome) — Cory uploads via
`github.com/cory-harelson/chess-trainer/upload/main`.

### 2026-09-14 (rev 15) — Tame Lion 6.Bg5 #4 flagged SKIP (transposition conflict with #5)

**Cory's report:** Theory #4 and Theory #5 of ch.19 "The Tame Lion (3...e5 4.dxe5 6.Bg5)"
transpose into the *same* position and then recommend different moves — the trainer marks
you wrong depending on which drill you're in.

**Confirmed identical node** (python-chess, ep-stripped):
`r2k1b1r/pppn1ppp/4bn2/4p1B1/4P3/2N2N2/PPP2PPP/2KR1B1R b - - 5 8`, Black to move.
- #4 reaches it via 7.Nf3 Nd7 8.O-O-O, then plays **8...h6**
- #5 reaches it via 7.O-O-O+ Nd7 8.Nf3, then plays **8...Kc8**

**SF16 verdict (depth 26-28, evals from Black):**

| node | course move | engine top | gap |
|---|---|---|---|
| transposition node | 8...h6 (#4) / 8...Kc8 (#5) | **Kc8** | h6 is 0.15-0.23 behind; both playable |
| after 8...Kc8 9.Bh4 | 9...Bb4 (#5) | **Bb4** | 0.00 |
| after 9...Bb4 | 10.Ng5 (course) | **10.Nd5** (0.00) | Ng5 = White's 3rd choice, -0.21 |
| after 10.Ng5 Bxc3 11.Nxe6 | 11...fxe6 (course) | **11...Bxb2+!** | **0.23 — course is imprecise here** |
| #5 end, 19...Re7 | — | Re7 | 0.00; Black a clean pawn up (6v5), ~+0.2 |

10 of #5's 12 Black moves are the engine's #1 choice and 5 are recaptures — it memorizes
like a forced sequence. #4's entire content is three moves (h6, Kc8, Bd6) into a dead-level
quiet ending, and 8...h6 *forecloses* #5 (after ...h6, Ng5 is answered by hxg5).

**Chapter tabulation** — of 14 lines in ch.19, ...h6 appears in 10; the 4 without it are
#6 (White trades on f6 himself), #9/#10 (bishop leaves g5 via Bxf4) and **#5**. So #5 is
the only line that leaves the g5-bishop unchallenged *on purpose* — the tactics are the point.

**Change:** `78e1cf10-9b48-4199-84d4-e348591aed09` (Tame Lion 6.Bg5 #4) gets
`note` + `flag:"skip"`. No move changes anywhere. Deep-equal asserted: exactly one
variation differs across all 6 courses; `moves`/`name`/`id` untouched.

**KNOWN GAP (not created by this change):** neither line covers 9.Bh4 Bb4 **10.Nd5**,
which is White's best (0.00). Black is fine (10...Nxd5 11.exd5 Bg4 12.Bg5 f5 13.Be3, level)
but it's off-book. Offered to Cory as a custom-course addition — pending his call.

### 2026-08-31 (rev 14) — material-count badge + course-wide numbering audit
### (4E #10 Alt, Philidor Qxd4 renames, upstream Alt-suffix sync, 8.h3 #10 reorder)

**Feature: material-count badge on the board (all views).** Two pills inside
`#board-wrap` (`#mat-top`/`#mat-bottom`, `.matbadge` CSS, z-index 10);
`updateMaterialBadges()` sums P1/N3/B3/R5/Q9 from `game.board()` at the end of
`renderPosition()` — the single render choke point, so explorer, trainer, and
every board load update automatically. Only the leading side's pill shows
(+N on that player's side, orientation-aware via `flipped`; hidden when equal;
tooltip spells out who is up how much).

**Cory's Theory 4E report verified — the error is UPSTREAM in Simon's course.**
Re-fetched live course data for all 5 chess.com courses and diffed id-by-id
against our DB (endpoint MOVED since 2026-08-22: now
`/service/courses/rpc/chesscom.courses.v1.CoursesTrainingService/GetCourseLearningSession`,
plain cookie auth from any chess.com page, same request body). Result: ids,
order, chapters, counts, info flags 100% identical in all 5 courses — zero
structural drift. Iron English 4E on chess.com itself has two #7s and no #3.
The second #7 (19 plies, id `e2903123`) is the 8...Qb6 alternative sitting
CORRECTLY between #10 and #11 in the move tree. Local fix: renamed
**"Theory 4E: #10 Alt"** + explanatory `note`; all other 4E numbers still match
chess.com (deliberately did NOT renumber the chapter to close the #3 gap).

**Philidor Ch4 naming bug (also upstream, Canty's):** 8 lines named
"…5.Nf3 / 6.Nxd4 / 7.Be3 #2-#6" and "…6.Nxd4 / 7.e5 #1-#3" actually play
6.**Qxd4** (move 11 verified in-data) → renamed 6.Nxd4→6.Qxd4, moves untouched.
Also fixed the "5.fxe5 # #10" double-# typo → "5.fxe5 #10".

**Upstream rename sync — chess.com dropped suffixes since our scrape (16 renames):**
IE: `1A #28 Alt`→`#28`, `2A #30/#31 Alt`→`#30/#31`. Black Lion: `Tame Lion 6. Bc4
Paused`→`…6. Bc4`, `Theory #22 - 8. b3 Alt`→`…8. b3`, `Be2 Theory #3 - Risky
Alternative Alt`→ sans Alt, `Shirov Theory #5 - 11. Bh3 Alternative Alt`→ sans
Alt, `3. Bd3 and 3. f3: Theory #2 Alt`→`#2`. Old Benoni: `Repertoire Clashes
Ref`→`Repertoire Clashes`, 5× `4.Nc3 Be7 | Alternative #N Alt`→ sans Alt,
`2.e3 #3 | …Nbd7 Alt` and `2.c3 #9 | …cxd4 Alt`→ sans Alt (upstream's double
space collapsed). **NOT synced (upstream noise, ours kept cleaner):** Black
Lion "…5. Be2: Theory #4 - 7. g5" gained a stray leading "/" upstream, plus 6
whitespace-only diffs (trailing/double spaces).

**Custom course:** `8.h3 #10` physically moved from after `8.h3 #1` to after
`8.h3 #9` (it's a 9.Be3-branch line; the picker family rendered 1,10,2…9).
Pure object move — ids, content, stats untouched.

**Known upstream quirks left as-is (course-faithful, for the record):**
IE 2A renders …#29,#32,#33,#30,#31 (Simon's own display order); Stonewall 1c
has two '#9' lines ('#7-#9 (Alternative 9...Nh5)' set and a '#9 (Alternative
10...g5)' after #12); Black Lion Quickstarter has two lines both named "The
Standard Set-up of the Risky Lion: 8. Re1" where the 22-ply one is a strict
prefix of the 32-ply one (candidate for a skip-flag if it bugs Cory in drills).

Validation: 2,110 non-partial strict replay clean (0 illegal, 0 non-canonical);
2,142 chapterId refs resolve; 32 partials; per-id deep diff = exactly the 26
intended name/note changes + 1 reorder, everything else byte-equal; `node
--check` clean; Playwright: badge (+1 correct side in both orientations, clears
on equality, trainer run on mobile viewport clean, 0 page errors), picker shows
4E …#10, #10 Alt, #11…, the Qxd4 renames, and 8.h3 #1-#10 in order.
Base: `543b52d` (clone == live raw, sha256 dd0312e7…).

### 2026-08-24 (rev 13) — study-session audit: Tame rebuilt, Be3-hook & Qe2 recapture fixed,
### c6-order unified, G4/NH2 rules derived (SF16-verified throughout)

Cory drilled the course and fired ~8 questions; every one was resolved with the
tabulate-all-siblings + engine method (SF16 d20-24). 18 objects changed, ids untouched.

**Rules derived (now in the read-me note):**
- **G4 RULE:** after ...g5, push ...g4 only when it forks the hook AND the horse (White
  pawn h3 + knight f3 both standing); if either is missing — or White just set Rd1
  against the d-file with d4/e5 tension on — ...Nf8 first. Verified across all 44
  decision nodes where both moves were legal; the four course ...g4 moves all fit
  (engine gaps 0.8-2.2 vs Nf8); the Nf8 cases fit or are free choices. THREE of our own
  g5-first swap lines (5.Bd3, 5.d5 #1, 5.d5 #3) drill ...Nf8 where the engine now
  prefers ...g4 by 0.3-0.8 — flagged to Cory as optional future refinements, NOT changed.
- **NH4 RULE extended to NH4/NH2:** whenever the knight leaves f3 (Nh4 before ...g5 or
  Nh2 after it), take d4 and jump ...Ne5 — even when Be3 can recapture (engine: exd4
  ~0.55 better than the old regroup in the 6.Be3-hook line).

**Line changes:**
- **Tame lines REBUILT** ('8.b3 - go Tame', '8.Re1 + 9.b3 - go Tame', 24p → 30p, same
  transposed tail, ids kept): Cory flagged a6-first + a Re8/Bf8 wander as "not Simon's
  plan" (Simon: b6, a6, Bb7, b5). Engine verdict: in the early-h6 order an early ...b6
  ALWAYS walks into d5! (~0.7-1.1 worse — Simon's own order has the spare tempo, ours
  spent it on h6), so the regroup is forced — but the expansion works right after it.
  New line: castle, Re8, Bf8, THEN b6 (30cp from best), h3 exd4 Nxd4, a6, Bf1 Bb7 —
  ends -0.12. White's a5 never punishes (checked). QS copy renamed
  "8.b3 — go Tame: regroup, then b6-a6-Bb7". The Nh4/Nf5→Bf8 line untouched (that
  maneuver is correct THERE, as Cory himself noted).
- **6.Be3-hook line FIXED** (24p → 28p): course's ...Nf8 after 10.Nh2 replaced with the
  rule-consistent 10...exd4! 11.Qxd4 Ne5 (engine-walked: Be2 Rg8 Kh1 g4 hxg4 Nfxg4,
  ends -0.22). Canty's Nf8 was 0.55 worse — book imprecision, rule wins.
- **8.Qe2 #1 REBUILT + renamed** '8.Qe2 #1 (dxe5: take with the pawn)' (22p → 28p):
  Simon's Nxe5-and-castle was the ONLY knight-recapture among 9 same-shape dxe5 nodes
  in the whole course (all others take with the pawn); engine says dead equal (0.05
  apart) — switched to the pawn recapture for one-answer-per-position consistency.
  Engine-walked tail: White's best is the immediate Nh4 pest; line teaches Nc5-e6,
  O-O, Ng5! (ends -0.46). QS copy renamed "8.Qe2 + dxe5 — take with the pawn, keep
  attacking".
- **c6 before Be7 unified** (FEN-identical swaps, engine-cleared ≤0.11 apart, zero
  punishes): 5.Nge2 #1-#5, 5.Bd3 (g5 first), 5.Be2 + the QS copies. Canty's Be7-first
  there was arbitrary. NOT swapped: 5.Bg5 (Be7 answers the bishop on g5 — purposeful) [swapped after all in rev 37]
  and the 2.d3 family (different structure).
- **Notes added:** Nfg4-vs-Nh5 in the 8.Nh4 engine lines (Canty's Nh5 needs Re1 spent —
  with White's rook still on f1, f4! refutes Nh5 by a full point; hence Nfg4);
  Be3-regroup QS lines now carry the no-hook rule text.

**Questions answered without changes (engine-verified):**
- 9...a5 in the 4.g3/Nge2 crash lines is the engine's BEST move at that exact moment
  (+0.48, next best hxg3 +0.32): it fixes a4 as the target for ...Nb6 and stops White's
  a5 before the knight needs b6. Not an odd insert — the timing is the point.
- Canty's systematic ...a5 after a4 in the MAIN lines would cost ~0.10-0.15 + a tempo
  (7...a5 -0.68 vs 7...Be7 -0.53) — kept Williams's order; a5 stays only where the
  structure demands it. Flagged as a possible future system conversion, Cory's call.
- "5.dxe5 — keep attacking" plays ...Nh5 (not Nf8/g4) because the kicked bishop sits on
  g3: Nh5! is the engine's best by ~1.2 (Nf8 there is -5.7 — never).

Validation: 2,110 strict replay clean; QS==parent 31/31; 0 dups; only the 20 intended
objects changed (asserted per-id); Playwright boot clean. Base: `cea1615`.

### 2026-08-24 (rev 12) — old 3.Bc4 bolt-ons removed from Black Lion + opening-level grouping

**Data (Cory's call):** the Black Lion course's 5 legacy `added:true` analysis-board
lines ("3. Bc4 Sideline: …", `source:"Own analysis"`, no chapterId) are DELETED —
they drilled the unsound 3...e5 answer that rev 11 replaced with Nxe4!, and kept
surfacing in the This Position tab. Black Lion 337 → 332; its "Added lines" picker
bucket disappears (no added lines remain). These were pre-custom-course bolt-ons, NOT
Williams course content — the never-edit-source-courses rule is intact. Verified: no
remaining references to the 5 ids anywhere in the DB; after 3.Bc4 the explorer now
shows exactly the 5 new custom lines, unanimous on Nxe4.

**UI/data: opening-level grouping in the pickers.** Cory wants the custom course's
chapters grouped by OPENING so future non-Lion lines have a home. Mechanism: chapters
may now carry `group:"<opening>"` — all 11 custom chapters got `group:"Black Lion"`.
Both the trainer picker and All Sections render an extra collapsible level for grouped
chapters: course ▸ **opening** ▸ chapter ▸ family ▸ lines (default collapsed, search/
pos-filter force-expand, tri-state checkbox on the opening row selects the whole
repertoire). Chapter DISPLAY names strip a leading "<group>" prefix ("Black Lion 1:
Main Line Storm" shows as "1: Main Line Storm" under the Black Lion header) — data
names unchanged, collapse keys unchanged. Courses without `group` render exactly as
before (byte-identical data, code path skips the level). New CSS: `.tr-ohdr` +
`.ind` indent modifiers + `.secitem.d4`.

Validation: 2,110 non-partial strict replay clean; 2,142 refs resolve; courses 1-5
untouched except Black Lion (asserted = original minus the 5); custom variations
byte-identical (only chapter objects gained `group`); Playwright pass (opening row
renders in both pickers with stripped chapter names + indentation, checkbox selects
218 trainable, search penetrates the new level, Iron English & friends unchanged,
3.Bc4 explorer matches = the 5 new lines only). Base: `d13ec5d`.

### 2026-08-24 (rev 11) — 3.Bc4 family REPLACED with Cory's Nxe4! analysis + Bxg5-sac note

Cory reviewed the old 3.Bc4 lines (rev 4 imports of the 3...e5-based analysis-collection
lines) and rejected them as unsound: **3.Bc4? simply hangs the e4 pawn — 3...Nxe4! —**
and the e4-knight covers g5, killing the Ng5/f7 ideas the old lines were built around.
He supplied a PGN of his own analysis (3 lines); every node was verified with Stockfish
16 at depth 22-24 in the container (`apt-get install stockfish` works; binary lands at
`/usr/games/stockfish`):
- After 3.Bc4, engine best IS 3...Nxe4 (-0.95); after 4.d3 Nf6 5.Ng5, best IS 5...d5
  (-1.9); at every White branch point the engine's best move is exactly the branch
  Cory's lines cover (7.Nf3 / 7.f3, 8.f4 / 8.O-O).
- His 10...Nxg4! sac vs 7.Nf3 is the engine's top line throughout (final -2.7).
- CRITICAL GAP the PGN didn't cover, engine-checked and added as a 4th line:
  **4.Bxf7+? Kxf7 5.Ng5+ Nxg5! wins a whole piece** (-5.4) — the fork trick fails
  because the e4-knight guards g5.

Changes (226→…→221 variations):
- Unique Coverage: 5 old "3.Bc4 #1-5" lines DELETED (in-slot), replaced by 4 new ones
  (new ids): #1 Nxe4! main 7.f3 (16p) · #2 7.Nf3 Nxg4! (24p) · #3 8.O-O Bxh3! (19p) ·
  #4 4.Bxf7+? Nxg5! (16p, engine-built). Sources: "Cory's analysis 2026-08-24,
  SF16-d24 verified"; links → his chess.com analysis collection (same collection as
  before — he updated it). Notes carry evals + plans. Chapter 30 → 29 lines.
- Quickstarter: "3.Bc4 — the exd3! trap" swapped in-slot for "3.Bc4 — Nxe4! free pawn"
  (new id, full copy of new #1 per the rev 10 convention).
- The old five e5-based lines REMAIN in the Black Lion course's "Added lines" bucket
  (they are pre-custom-course bolt-ons, not Williams course content) — flagged to Cory
  for possible removal, not touched here.
- **Bxg5-sac note upgraded** (QS "dxe5 mid-storm — the Bxg5 sac is fine" + parent
  "8.Qe2 #6"): Cory asked whose sac and why the line ends with his king exposed.
  Engine answer baked into the note: it's WHITE's piece sac (11.Bxg5!? hxg5 12.Nxg5);
  Black takes everything, meets Bxf7+ with 13...Kf8!, trades the attacker with
  14...Nh7!, ends bishop-vs-three-pawns up with the attack spent (SF16 d24: -1.1);
  plan after the line ends: ...Bf7!, ...Kg8 castling by hand, then convert. Moves
  untouched (the line still mirrors course Theory #16 exactly).

Validation: 2,115 non-partial strict replay clean; 2,142 chapter refs resolve; courses
1-5 deep-equal; QS==parent 31/31; 0 dups (QS-internal and non-QS); Playwright boot +
rendered All Sections check (new family renders, 5 lines match the post-Nxe4 position);
only intended objects changed (asserted per-id). Base: built on `5a19bad`.

### 2026-08-24 (rev 10) — Quickstarter lines extended to full length + 3.Bc4 "why" note

Cory's asks: (1) check the Quickstarter itself for the shorter-prefix-duplicate problem;
(2) he likes the whittled-down SELECTION but not the truncation — extend each QS line
back out to its parent custom line's full ending.

- **Within-QS dup scan: 0 before, 0 after** (pairwise SAN-prefix/exact over the 31
  trainable QS lines). The QS was already clean internally.
- **15 QS lines extended to their parents' full move lists** (ids/names/notes/links all
  unchanged — only `moves` grew; stats survive): 8.h3 #2 24→30 · 8.Qe2 #6 26→34 ·
  8.Re1 #1 22→32 · 9.Nh4 #1 26→32 · 9.Nh4 #6 32→44 · 9.Be3 #1 24→30 · 9.Be3 #5 24→40 ·
  5.Bg5 26→40 · 5.Rg1 #2 30→48 · 5.d5 #3 22→34 · 5.Bd3 22→30 · 2.d3 #1 22→30 ·
  6.Qxd4 #17 20→28 · 7.Nxb5/8.Bg2 #1 24→32 · 5.Nge2 #2 22→28. The other 16 were already
  full length. QS ply range now 20–48. **Every QS line is now an exact move-list copy of
  the custom main line named in its `source`** — wording updated from "condensed from 'X'"
  to "same line as 'X'" on all 31 (the quoted parent name is the machine-checked part).
  QS↔main duplication is BY DESIGN (Cory: the QS is the curated selection).
- **3.Bc4 provenance question answered in-app:** Cory flagged the QS "3.Bc4 — the exd3!
  trap" as a weird move order (...e5 before ...Nbd7) with a non-course link. Explanation:
  vs 2.Nf3+3.Bc4 the slow 3...Nbd7 invites 4.Ng5! at f7 — 3...e5! is the antidote and the
  pawns (4...d5!, 6...e4) punish the knight; Nbd7 comes at move 10. All five 3.Bc4 lines
  share this order. They come from the Black Lion course's 5 `added` analysis-board lines
  (`source: "Own analysis"`, links to a chess.com analysis COLLECTION, not a course —
  imported to "Sidelines: Unique Coverage" in rev 4 as the only 2.Nf3/3.Bc4 coverage).
  Added a "why e5 first" note to both the QS line and Unique Coverage's 3.Bc4 #1.

Validation: 2,116 non-partial strict replay clean; 2,143 chapter refs resolve; courses
1–5 deep-equal; only QS `moves`/`source` + two `note` fields changed (asserted); 31/31
QS == parent move-lists; Playwright boot + rendered All Sections check (44-ply squeeze
line renders, note present, no page errors). Base verified: built on `b2c404a` (ls-remote
+ working-tree hash match).

### 2026-08-24 (rev 9) — custom-course dedup + verified links + All Sections reorg + Return button

**Cory's audit ask: check every Cory's-Custom line (esp. Quickstarter) for wrong links /
mixed-up moves, and remove same-line-but-shorter duplicates from the main chapters.**

Audit method (all programmatic, embedded chess.js): strict replay of every line; each
line's moves cross-checked against its LINKED source-course variation (exact / SAN-prefix
/ FEN-transposition-at-same-ply, ep-field normalized); every Quickstarter `source:
"condensed from 'X'"` resolved to parent X and checked for SAN-prefix + identical link;
pairwise prefix/exact dup scan within non-QS chapters.

Findings + fixes:
- **All 226 lines replayed legally; every QS line was a clean prefix of its named parent
  with the parent's exact link** — no moves from one line contaminating another. The two
  content "divergences" (QS 5.Bd3, 5.d5 #1) are the documented g5-first swaps: final FENs
  match the Canty originals modulo the en-passant field.
- **4 true prefix-duplicates REMOVED from main chapters** (kept the longer lines; ids of
  kept lines untouched): BL1 `8.Re1 #1` (22p ⊑ #2/#3/#4) · BL6 `5.fxe5 #1` (18p ⊑ #5/#6)
  · BL6 `6.Qxd4 #1` (20p ⊑ #19/#20) · BL6 `6.Qxd4 #2` (24p ⊑ #27–#34). Their content
  remains as the QS condensations + the longer extensions. The 5.fxe5/6.Qxd4 #1 family
  notes were carried onto the new #1s. 226 → 222 variations.
- **Renumbered to close the gaps** (names only — ids/stats survive): 8.Re1 #2-6 → #1-5,
  5.fxe5 #2-6 → #1-5, 6.Qxd4 #3-34 → #1-32. Root cause of Cory's "link opens the wrong
  line number": the deleted #1/#2 were Williams's unnumbered chapter-OVERVIEW lines, so
  custom `#N` linked course `Theory #(N-1)` / `#(N-2)`. After renumbering, custom
  `5.fxe5 #N` and `6.Qxd4 #N` link course `Theory #N` exactly (offset 0, verified).
  8.Re1 keeps a uniform offset (course numbers Re1 as Theory #33+); other families were
  already offset-consistent. 6.Nxd4 deliberately untouched — its missing #4 is rev 7's
  move-identical dup removal and its −1 offset is uniform.
- **2 QS retargets:** "Storm vs 8.Re1" link → the new `8.Re1 #1` (old link pointed at the
  deleted overview's course line); "4.f4 — exd4!" source+link → `'6.Qxd4 #17'` (the
  longest extension of its stem). QS parent/link consistency now 31/31.

**UI (2 features + 1 tooltip):**
- **All Sections tab reorganized** — was one flat list with a silent 300-per-course cap;
  now the trainer picker's hierarchy (course ▸ chapter ▸ trGkey name-family ▸ lines),
  everything default-collapsed, search force-expands (500-row cap with an explicit
  "+N more" note), scroll position preserved. Reuses tr-chdr/tr-hhdr/tr-ghdr styles and
  trComputeChapters/trGkey; new `.secitem.d2/.d3` indent rules. Line rows unchanged
  (badges, note dots, plies, partial-line external links, click-to-load).
- **↩ Return button + Backspace** — clicking a line in the matches panel or All Sections
  now snapshots {moveStack, ptr, flipped} to a jumpStack (max 40) before the line replaces
  the board; Return/Backspace pops it: forward moves from the opened line are discarded
  and the explored position + its matches list come back. Button lives in #controls,
  visible only on the explorer tab with a non-empty stack; multiple jumps unwind in order.
- Matches-panel ↗ tooltip for added lines now says "Open the source line on chess.com"
  when the link targets a course variation ("analysis board" wording was wrong for most
  custom lines).

Validation: 2,116 non-partial lines strict-replayed, 0 illegal / 0 non-canonical; 2,143
chapterId refs all resolve; courses 1–5 deep-equal pre/post splice; variation order
preserved (subsequence-asserted); Playwright UI pass 20/20 (jump/Return flows incl.
Backspace, collapsed hierarchy counts, search expand, trainer picker unchanged, phone
width). Base verified: built on real `cbbc5b1` (clone HEAD = ls-remote = recorded rev 8
SHA, byte-identical).

### 2026-08-24 (rev 8) — FIX: picker showed custom course as one "Added lines" bucket

**The bug (renderer, not deploy):** `trComputeChapters()`'s explicit-chapters branch
routed EVERY `added:true` variation to "Added lines" unconditionally, ignoring its
`chapterId`. All 226 custom-course lines are `added:true`, so the picker collapsed the
whole course into a single "Added lines" chapter. Revs 1-7 all deployed fine — the
data (11 chapters, renamed lines) was live everywhere; only the chapter RENDERING was
wrong. Reports of "the new organization isn't live" on 08-23 were this bug, not
caching. Lesson recorded: verifying `window.COURSES_DB` proves the DATA shipped, not
that the UI renders it — verify the rendered picker too.

**Fix (one line, DB-semantics identical for courses 1-5):**
`byId[v.chapterId] || (v.added ? 'Added lines' : 'Other')` — an added line whose
chapterId resolves now uses its explicit chapter; only chapterId-less added lines
(Black Lion's 5 legacy analysis-board lines) still fall back to "Added lines".
Verified against all 6 courses: courses 1-5 route identically to before.

**Plus:** custom course variations physically re-sorted into chapter order
(stable sort, IDs & content untouched — training stats unaffected) because the picker
lists chapters by first appearance; without the sort, Black Lion 2 rendered after the
Sidelines chapters. Courses 1-5 byte-identical; custom course deep-equal modulo order.
Validation: 226/226 strict chess.js replay clean, 0 orphan chapterIds.

### 2026-08-23 (rev 7) — coverage complete: 4.f4 (Williams) + 4.g4 & 4.g3 (Canty)

Position-level audit of all 495 source-course lines vs the custom course found exactly
three uncovered White systems; Cory picked sources and all three are now in (verbatim,
no transforms needed — all deviate before the move-5 setup):
- **Black Lion 6: 4.f4 (Williams)** (46): 5.fxe5 #1-6 (Qxd8+ endgame lines), 6.Qxd4
  #1-34 (the main battleground), 6.Nxd4 #1-7. One move-identical dup removed.
- **Black Lion 7: 4.g4 — b5! Counter (Canty)** (10): the 4...h6/5...e5/6...b5! counter-
  gambit (7.Nxb5, 7.a3, 7.Bg2 answers).
- **Black Lion 8: 4.g3 Fianchetto (Canty)** (7): chosen over Williams per engine
  comparison — identical repertoires vs 5.Nf3, Canty's ...h5!-h4 crash vs 5.Nge2.
Plus 3 new Quickstarter lines (one per system). 160 → 226 variations, 8 → 11 chapters;
courses 1-5 deep-equal. Every White system in either source course is now either in the
custom course or deliberately excluded (Williams 3...e5 queen-trade order, full Tame
setup, Canty's 2...e5 vs 2.f4).

### 2026-08-23 (rev 6) — custom course reorganized into 8 chapters + Quickstarter Guide

Restructured per Cory's ask. ALL existing variation ids preserved (training stats survive;
only names + chapterIds changed). New chapter layout: Quickstarter Guide (29 incl. the
read-me info line) · Black Lion 1: Main Line Storm (30) · Black Lion 2: Nh4 Jump — Take
d4 (13) · Black Lion 3: Be3 Regroup & b3 Tame (13) · Black Lion 4: 5th-Move Sidelines
(21) · Black Lion 5: Shirov Gambit (14) · Sidelines: 2.f4 (10) · Sidelines: Unique
Coverage (30). Lines renamed to "<system> #N" style so trGkey groups them into clean
picker subsections (e.g. 8.h3 #1-10, 8.Qe2 #1-6, 9.Nh4 #1-11).

Quickstarter (28 trainable, 20-32 plies, modeled on the Iron English one): one line per
core idea, condensed from full lines (same ids NOT reused — new ids; source field names
the parent), note = the rule. Covers: h3-hook storm, Qe2 lines, dxe5 trades, Bxg5 sac,
Ba2/Nf5 recipe, b3 Tame, Nh4 take-d4 (x3), Be3 regroup (x2), dxe5 Bxf7 trick, 6.Be3
hook, 5th-move sidelines (Bg5/Rg1 mate/d5/dxe5/Bd3), Shirov x2, 2.f4 x2, 2.d3, 3.Bc4
trap, 4.Be3. 132 → 160 variations, 5 → 8 chapters; courses 1-5 deep-equal.

### 2026-08-23 (rev 5) — custom Ch.1: the Nh4 jump + the 9.Be3 regroup (+24 lines)

Filled the two gaps the Canty-vs-custom position scan found. (1) Canty's 9.Nh4 block
(11 lines, setup reordered, FEN-identical) — knight to h4 before ...g5 → 9...exd4! then
...Ne5, queens on. (2) Canty's 9.Be3 block (10 lines) — no h3 hook means the g5/g4 kick
fails (engine: 9...Nf8 +0.64 vs 9...g5 +1.15; Cory's g5-then-exd4/Ne5 idea tested and
rejected, no tactic but ~0.5 worse) — the ONE exception to g5-first. (3) 6.Be3 door:
Canty's #2 imported (h3-hook g5 line); Canty's #1 (9...Nb6 roundabout) NOT imported —
it only works in his interleaving; in Cory's order 8...exd4 is 66cp better, replaced by
an engine-built line (+0.07). (4) Two engine-built 8.Nh4 lines for Cory's exact order
(main stem +0.34, Be3 door +0.07), builder tolerance 35cp, White moves scripted.
Custom course 108 → 132; chapter info line now carries the NH4 and BE3 rules.

### 2026-08-23 (rev 4) — custom course: +chapter "Early Sidelines — Unique Coverage" (30 lines)

Sidelines only ONE course covers, imported verbatim into the custom course so Cory's
whole repertoire lives in one place: Canty's 2.d3 (10 — Williams has none), Williams's
3.Bd3 / 3.f3 (5 + overview deduped), Williams's 2.Nf3/3.Bc4 sideline (5, added-lines with
their own analysis links, preserved), Williams's 4.Be3/f3 setups (10, overview deduped).
Cross-coverage verified programmatically (the other course has 0 lines for each; Canty's
only 2.Nf3 hit is an info model game). Custom course 78 → 108 variations, 4 → 5 chapters;
courses 1-5 deep-equal, only the custom-course span changed.

### 2026-08-23 (rev 3) — custom course: +2 chapters (Canty Shirov, Williams 2.f4)

Ch.3 "Canty Shirov Gambit (5.g4)": all 14 Philidor Ch.3 lines verbatim; one line carries
a QUEEN-FIRST warning note (the bishop-first habit loses ~1.9 in the Shirov — do not
generalize it there). Ch.4 "Williams vs 2.f4 (2...d5!)": Williams's 10 unique 2.f4 lines
verbatim (quickstarter / Theory Overview / Theory #10 were move-identical — deduped to
one). Note: Williams answers 2.f4 with 2...d5 while Canty's Philidor Ch.7 plays 2...e5 —
Cory drills Williams's system. Custom course 54 → 78 variations, 2 → 4 chapters; only
the 6th course's JSON span changed, courses 1-5 deep-equal verified.

### 2026-08-23 (later) — custom course Ch.2: g5-first policy (Cory's h4-bishop rule)

Cory's rule for the Nf8-vs-g5 order in "Canty 5th-Move Sidelines": **if White's dark
bishop was kicked to h4, ...Nf8 comes first; otherwise ...g5 first** (Simon's order —
keeps the knight out of h4), unless g5-first is a blunder. Applied to the custom course
only (Canty originals untouched): 5.Bd3, 5.d5 #1, 5.d5 #3 swapped to g5-first
(engine costs −0.44 i.e. IMPROVEMENT, +0.10, +0.38 — no tactics, all FEN-identical
transpositions, hxg5-hang guard clean); 5.d5 #2 reverted to Canty verbatim (the earlier
Nf8-first fix is superseded by this rule). Bishop-on-h4 lines keep Nf8-first: 5.Be2,
5.Bg5, 5.dxe5 #3. Only the 6th course's JSON span changed — courses 1-5 byte-identical
(deep-equal verified).

### 2026-08-23 — NEW COURSE: "Cory's Custom Study Lines" (54 lines, 2 chapters, purely additive)

Cory's personal drill repertoire — derived lines only, **no original course content
edited**. All 54 variations are `added:true`, `site:"custom"`, each with `source`, a
`link` back to the source variation on chess.com where derived, and `note` explaining
the derivation. Spliced additively before the closing `]}` of `COURSES_DB`
(pre-existing text byte-identical; stripping the 6th course reproduces the old DB).

**Ch.1 "Black Lion Main Line — Early h6" (33):** every Williams Risky Lion standard-setup
line with Black's setup reordered to h6→c6→Be7→Qc7 (26 lines, final positions
FEN-identical to Williams's — engine-verified at every intermediate node, SF16 d18-22;
no White deviation exceeds his normal +0.5, all Bxf7+/Ng5/Bg5 sacs lose). 6 Williams
lines are unreachable in this order (8.Bg5/8.Ng5 hang to hxg5) — deleted by design,
documented in the chapter's info line. The 8 Risky-vs-b3 lines (already flag:"skip" in
the Black Lion course) are replaced by 3 engine-built Tame conversions: castle, ...a6,
...Re8, ...Bf8, then react (immediate ...b6 is 0.5-0.9 worse here — d5!/dxe5 tricks;
final evals 0.00/+0.02/+0.32). Plus 3 verbatim Canty 6.dxe5 guard lines (the one tax
of early h6: 7.Bxf7+ Kxf7 8.Nxe5+ trick).

**Ch.2 "Canty 5th-Move Sidelines — Bishop First" (21):** all of Madman's Philidor Ch.2;
4 lines with consecutive ...Qc7/...Be7 swapped to bishop-first (5.dxe5 #1/#2/#3/#7 —
transpose exactly, swap nodes engine-clean); 5.d5 #2 drilled as 9...Nf8 before ...g5
(engine: +0.65 vs +0.92 — course order gives White 10.a5 free); rest verbatim.
NOTE: bishop-first is Ch.2-only — in the Shirov Gambit chapter ...Be7-first loses
material (-1.9); do not generalize.

Validation: 54/54 strict chess.js replay clean in the live file's own engine; all
chapterIds resolve; courses 1-5 untouched (deep-equal verified pre/post splice).

### 2026-08-22 — real chess.com chapters for the 3 legacy courses + picker starts fully collapsed

Cory's ask (two items): (1) course subsections in the trainer picker must match the real
chess.com course structure — the legacy heuristic lumped e.g. all of Old Benoni's theory
into one "Theory" bucket and merged Iron English's 1A/1B/1C sub-chapters; (2) the picker
should open with EVERYTHING collapsed (it previously default-expanded all course headers).

Changes:
- Fetched real chapter structure for Iron English Botvinnik (32 ch), The Black Lion
  (29 ch), Old Benoni (12 ch) via `GetCourseLearningSession` and spliced
  `"chapters":[…]` + per-variation `"chapterId"` into `COURSES_DB` — purely additive
  (1,246 insertions, +70,066 bytes; stripping them reproduces the previous DB exactly;
  the two code edits below add the other 29 bytes of the 724,466 → 794,561 delta).
  100% of non-added variation ids matched lessonsHeaders ids; info flags agree 100%.
- `trComputeChapters()` explicit branch now routes `v.added` lines to "Added lines"
  (Black Lion's 5 analysis-board lines have no chess.com chapterId).
- Picker course headers now default collapsed: `mkHdr('tr-chdr', …, defOpen)` call
  changed `true` → `false` (~line 2884). Search / position filter still force-expand.
- No moves, names, notes, or flags touched. Old heuristic code left in place (dead for
  these 5 courses, still the fallback for any future course without chapter data).

**Extraction gotcha UPDATE (supersedes the JWT/iframe dance for this endpoint):**
`GetCourseLearningSession` now works with plain cookie auth from any chess.com page —
`fetch(RPC, {method:'POST', credentials:'include', headers:{'content-type':
'application/json','connect-protocol-version':'1'}, body:{contextType:'moveTrainer',
contextId:<courseUuid>}})`. No authorization header needed; a captured-but-stale JWT
actively CAUSES 401 "Invalid JWT Token". The iframe fetch-patch capture may still be
needed for `GetCourseTrainingForLearning` (untested today).

Base verified per rule #1: live raw = 724,466 bytes / sha256 `1189c8cf4c703207…`,
byte-identical to the clone. Validation: 1,894 non-partial lines replayed strictly, 0
illegal, 0 non-canonical; 1,921 chapterId refs all resolve; Playwright UI pass (5
collapsed course rows on load; Old Benoni 12 / Iron English 32 / Black Lion 29+Added
chapters render; search expand + re-collapse; drill smoke test clean).

### 2026-08-21 — Stonewall Dutch 2b move-order notes (3 notes, no move changes)

Cory's ask: one answer per position when drilling. The 2b Bg5 line
(1.d4 f5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Bb4 5.e3 Bxc3+ 6.bxc3 O-O 7.Bd3 d6 8.Ne2) appears
twice in the Quickstarter under the *same title*, diverging only at black's 8th move —
8...e5 vs 8...h6 — from an identical position, which made it unlearnable.
Stockfish 24: 8...h6 −0.03 vs 8...e5 −0.15; 8...e5 allows 9.c5! (+0.24), white's only
good idea, resolving his doubled c-pawns after cxd6 cxd6. The h6 insert
(9.Bxf6 Qxf6) puts the queen on f6 so ...dxc5 / dxe5 is met by Qxe5.

Annotated (no moves touched):
- `9a98b9fb` Quickstarter 2b 8...e5 → note + `flag:"skip"`
- `2bb285e0` chapter "2.c4 e6 3.Nc3 Nf6 4.Bg5 #1" (same 8...e5 order) → note + `flag:"skip"`
- `70704c47` Quickstarter 2b 8...h6 → "PREFERRED move order" note

Base verified by SHA-256 against the live raw file before editing (rule #1): 723,949
bytes / `7300c19aada5ca95aee5…`, matched the clone exactly. The splice is purely
additive — three `,"note":…[,"flag":"skip"]` fragments inserted before the closing brace
of three variation objects; stripping those fragments back out reproduces the previous
file character-for-character. Validation: 1,894 non-partial lines replayed strictly
through the embedded chess.js — 0 illegal, 0 non-canonical, 32 partials, 678 chapterId
refs all resolving, notes 10 → 13. No other field changed.

NOTE for whoever ships the next change: `flag:"skip"` is cosmetic only — it strikes the
line through in the browser/picker lists but the trainer still serves it. Cory wants
flagged lines actually excluded from the training pool by default; that needs a code
change in the pool filters (`trRenderPicker` / the two `tr-include-info` filters around
lines 2716-2880), treating `flag === 'skip'` like `info`. Not done here — flagged as the
next candidate.

### 2026-08-18 — added Lifetime Repertoires: Stonewall Dutch (520 sections)

GM Simon Williams, Black. Extracted via the Connect-RPC protocol in the playbook
(`GetCourseLearningSession` → 520 `lessonsHeaders` + 27 chapters, then
`GetCourseTrainingForLearning` per variation, 6-way concurrency, 0 fetch errors).
Shipped with explicit `chapters` + per-variation `chapterId` — chapter runs are
contiguous and in chess.com display order, all 27 resolve, no "Other" bucket.
`info: true` on the 36 `INFORMATIONAL` sections; the 69 `ALTERNATIVE` sections are
trainable like normal lessons. No partial lines — all 520 start from the initial
position. Validation: every ply replayed through the embedded chess.js and every
resulting FEN compared to chess.com's own per-ply FEN — 13,311 plies, 0 mismatches.
Canonicalized 5 SANs chess.com over-specified: 4× `Nge2`→`Ne2` (2.Nc3 Anti-Dutch lines)
and 1 missing mate suffix `Rh1`→`Rh1#` (Jaskolka–Howell model game).
Base verified against the live raw file by SHA-256 before merging (rule #1); the splice
is purely additive — the pre-existing 416,890-byte `COURSES_DB` text is byte-identical.

### 2026-08-15 · `2d7a2a6` — restore + transpose
Rebuilt from `c66c306` (last good version), ported the line-notes/flag feature forward
from `ef9bc25`, applied the Black Lion move-order transposition (46 lines).
Restored what `ef9bc25` had dropped: the Madman's Philidor course, explicit chapter
support, session persistence, back-gesture trap.
Verified live: 4 courses, 1,374 lines, 0 errors.

### 2026-08-15 · `ef9bc25` — line notes feature ⚠️ REGRESSION
Added the notes/flag UI and 10 flagged Risky Lion lines — good work, but built on a
pre-Aug-14 base. Silently reverted: the Madman's Philidor course (4 courses → 3),
explicit chapters (159 `chapterId` refs → 0), session persistence, back-gesture trap.
Black Lion dropped 337 → 332. **This is rule #1 and #3 in action.** Recovered in
`2d7a2a6`.

### 2026-08-15 · `c66c306` — session persistence + Android back gesture
### 2026-08-14 · `da08a12` — over-disambiguated SAN fix (`Nfd7` → `Nd7`) + sloppy fallback
### 2026-08-14 · `fb23980` — Madman's Philidor real chess.com chapter structure
### 2026-08-14 · `3403744` — added The Madman's Philidor Defense (158 sections)

---

## SHIPPING (the path that works)

`git push` is denied from Claude sessions. The working method:

1. Write the finished file(s) to `/mnt/user-data/outputs/` in the container.
2. Open `https://github.com/cory-harelson/chess-trainer/upload/main` in Claude in Chrome.
3. `find` the "Choose your files" file input, then `file_upload` with the container paths.
   **This works** — `/mnt/user-data/outputs/...` is an allowed path (verified 2026-08-18,
   both `index.html` and `BUILD_LOG.md` in one call). The earlier note that `file_upload`
   rejects container paths was wrong; you do NOT need the in-page `fetch` + `DataTransfer`
   dance. Keep that as a fallback only if the upload tool ever refuses.
4. Fill the commit summary and submit via `find` + ref (coordinate clicks miss — the
   page shifts). **The first submit reliably clears the message field without committing
   while keeping the files attached** — re-enter the message and submit again.
5. Confirm with the commits atom feed
   (`https://github.com/cory-harelson/chess-trainer/commits/main.atom` — no API rate
   limit), then verify the live site. Note: fetching `cory-harelson.github.io` from a
   `github.com` page fails CORS — navigate the tab to the live URL and read
   `window.COURSES_DB` in page context instead.
