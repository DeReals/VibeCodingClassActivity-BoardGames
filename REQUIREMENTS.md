# Connect Four Requirements and Iteration Plan

## Scope

Build a playable Connect Four browser game in JavaScript. Support both two
humans sharing one computer and one human playing against the computer. Keep
the implementation small enough to grow through four approximately
eight-minute iterations.

The rules below are authoritative. The plan adds no game rules; interface
choices are identified separately.

## Functional requirements

1. Start each game with an empty board of 6 rows and 7 columns.
2. Red moves first, and Red and Yellow alternate turns.
3. A move selects a column. Its disc occupies the lowest empty cell in that
   column.
4. A full column cannot be played. Reject the move without changing the board
   or current player, so that player can choose again.
5. Detect a win when a player has four or more contiguous discs horizontally,
   vertically, or diagonally in either direction. End the game immediately.
6. If all 42 cells are occupied and there is no winner, end the game as a
   draw.
7. In human-vs-computer mode, provide two computer levels:
   - Level 1 chooses a random legal column.
   - Level 2 takes an immediate winning move if one exists; otherwise it
     blocks an opponent's immediate winning move if one exists; otherwise it
     chooses a random legal column.
8. Present the board, current player or game result, and any invalid-column
   feedback clearly enough to play in a browser.

## Interface decisions

- Provide a way to choose local two-player or human-vs-computer mode and,
  for computer mode, level 1 or level 2.
- In computer mode, randomly assign Red and Yellow between the human and
  computer. Red still moves first; if the computer is Red, it makes the opening
  move.
- Wait 0.5 seconds before each computer move.
- Changing the selected game mode starts a fresh game.
- Keep a visible new-game button available during play; restarting keeps the
  selected mode.
- Do not add gameplay features such as undo, scoring, or alternate rules in
  this activity plan.

## Four-iteration plan

Each iteration should leave the game in a runnable, testable state.

### Iteration 1 — Board and legal moves (about 8 minutes)

Implement the browser board, two-human turn-taking, and disc drops to the
lowest available cell. Reject moves in full columns without changing the
board or turn.

**Acceptance checks:** the board starts empty; Red moves first; legal moves
land at the bottom and stack upward; turns alternate after legal moves; a full
column rejects another move and leaves the same player to move.

### Iteration 2 — Wins and draws (about 8 minutes)

Add terminal game states and win detection in all four orientations. Stop
accepting moves as soon as a win or draw is reached.

**Acceptance checks:** verify the supplied horizontal sequence
`3, 3, 4, 4, 5, 5, 6` gives Red a win on move 7; verify the supplied diagonal
sequence `0, 1, 1, 2, 3, 2, 2, 3, 3, 6, 3` gives Red a win on move 11 with no
earlier winner; verify a full board with no winner is a draw; verify no move
is accepted after a terminal result.

### Iteration 3 — Human vs. computer, level 1 (about 8 minutes)

Add mode selection and a level 1 computer opponent. The computer must choose
only from legal columns, and the game must continue to apply the same turn,
drop, win, and draw rules.

**Acceptance checks:** local two-human mode still works; in computer mode the
computer makes a move whenever it owns the turn, including the opening turn
when assigned Red; a full column is never selected; game outcomes are handled
by the same terminal-state logic.

### Iteration 4 — Computer level 2 and final rule checks (about 8 minutes)

Add level 2's immediate-win and immediate-block priorities, then random legal
fallback. Run the supplied rule checks and address usability issues without
adding gameplay rules.

**Acceptance checks:** level 2 takes an available immediate win; when it has
no immediate win but the opponent has one, it blocks that column; when
neither condition applies, it chooses a legal column. Recheck full-column
rejection and both supplied win sequences.
