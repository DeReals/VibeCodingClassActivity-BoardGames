import assert from "node:assert/strict";
import test from "node:test";
import {
  COLUMN_COUNT,
  ROW_COUNT,
  assignComputerPlayers,
  chooseComputerColumn,
  chooseRandomLegalColumn,
  createGame,
  dropDisc,
  getLegalColumns,
} from "../src/connect-four.js";

test("starts with an empty 6-by-7 board and Red to move", () => {
  const game = createGame();

  assert.equal(game.board.length, ROW_COUNT);
  assert.ok(game.board.every((row) => row.length === COLUMN_COUNT));
  assert.ok(game.board.flat().every((cell) => cell === null));
  assert.equal(game.currentPlayer, "Red");
  assert.equal(game.moveCount, 0);
  assert.equal(game.status, "playing");
  assert.equal(game.winner, null);
  assert.deepEqual(game.winningCells, []);
});

test("drops discs into the lowest empty cell and alternates players", () => {
  const game = createGame();

  assert.equal(dropDisc(game, 3), true);
  assert.equal(game.board[ROW_COUNT - 1][3], "Red");
  assert.equal(game.currentPlayer, "Yellow");

  assert.equal(dropDisc(game, 3), true);
  assert.equal(game.board[ROW_COUNT - 2][3], "Yellow");
  assert.equal(game.currentPlayer, "Red");
  assert.equal(game.moveCount, 2);
});

test("detects the supplied horizontal win and ends the game immediately", () => {
  const game = createGame();
  const moves = [3, 3, 4, 4, 5, 5, 6];

  moves.forEach((column, index) => {
    assert.equal(dropDisc(game, column), true);
    assert.equal(game.status, index === moves.length - 1 ? "won" : "playing");
  });

  assert.equal(game.winner, "Red");
  assert.equal(game.currentPlayer, "Red");
  assert.equal(game.moveCount, moves.length);
  assert.deepEqual(
    new Set(game.winningCells.map(({ row, column }) => `${row},${column}`)),
    new Set(["5,3", "5,4", "5,5", "5,6"]),
  );
});

test("detects a vertical win", () => {
  const game = createGame();

  for (const column of [0, 1, 0, 1, 0, 1, 0]) {
    assert.equal(dropDisc(game, column), true);
  }

  assert.equal(game.status, "won");
  assert.equal(game.winner, "Red");
  assert.equal(game.winningCells.length, 4);
});

test("detects the supplied diagonal win without an earlier winner", () => {
  const game = createGame();
  const moves = [0, 1, 1, 2, 3, 2, 2, 3, 3, 6, 3];

  moves.forEach((column, index) => {
    assert.equal(dropDisc(game, column), true);
    assert.equal(game.status, index === moves.length - 1 ? "won" : "playing");
  });

  assert.equal(game.winner, "Red");
  assert.deepEqual(
    new Set(game.winningCells.map(({ row, column }) => `${row},${column}`)),
    new Set(["5,0", "4,1", "3,2", "2,3"]),
  );
});

test("detects a diagonal win in the opposite direction", () => {
  const game = createGame();
  const moves = [6, 5, 5, 4, 3, 4, 4, 3, 3, 0, 3];

  moves.forEach((column, index) => {
    assert.equal(dropDisc(game, column), true);
    assert.equal(game.status, index === moves.length - 1 ? "won" : "playing");
  });

  assert.equal(game.winner, "Red");
});

test("rejects a full column without changing the board or current player", () => {
  const game = createGame();

  for (let move = 0; move < ROW_COUNT; move += 1) {
    assert.equal(dropDisc(game, 0), true);
  }

  const boardBeforeInvalidMove = game.board.map((row) => [...row]);
  const playerBeforeInvalidMove = game.currentPlayer;
  const moveCountBeforeInvalidMove = game.moveCount;

  assert.equal(dropDisc(game, 0), false);
  assert.deepEqual(game.board, boardBeforeInvalidMove);
  assert.equal(game.currentPlayer, playerBeforeInvalidMove);
  assert.equal(game.moveCount, moveCountBeforeInvalidMove);
});

test("rejects further moves after a win", () => {
  const game = createGame();

  for (const column of [3, 3, 4, 4, 5, 5, 6]) {
    assert.equal(dropDisc(game, column), true);
  }

  const boardAfterWin = game.board.map((row) => [...row]);

  assert.equal(dropDisc(game, 0), false);
  assert.deepEqual(game.board, boardAfterWin);
  assert.equal(game.moveCount, 7);
  assert.equal(game.winner, "Red");
});

test("ends in a draw when all 42 cells are filled without a winner", () => {
  const game = createGame();
  const drawSequence = [
    3, 0, 0, 1, 0, 0, 1, 0, 5, 0, 5, 1, 6, 1, 1, 2, 1, 3, 2, 4, 2,
    2, 2, 2, 3, 5, 3, 6, 3, 3, 4, 4, 4, 4, 5, 5, 4, 5, 6, 6, 6, 6,
  ];

  drawSequence.forEach((column, index) => {
    assert.equal(dropDisc(game, column), true);
    assert.equal(game.status, index === drawSequence.length - 1 ? "draw" : "playing");
  });

  assert.equal(game.moveCount, ROW_COUNT * COLUMN_COUNT);
  assert.equal(game.winner, null);
  assert.equal(dropDisc(game, 0), false);
});

test("rejects column values outside the board", () => {
  const game = createGame();
  const boardBeforeInvalidMove = game.board.map((row) => [...row]);

  for (const column of [-1, COLUMN_COUNT, 1.5, Number.NaN]) {
    assert.equal(dropDisc(game, column), false);
  }

  assert.deepEqual(game.board, boardBeforeInvalidMove);
  assert.equal(game.currentPlayer, "Red");
  assert.equal(game.moveCount, 0);
});

test("lists open columns and excludes full columns from random legal choices", () => {
  const game = createGame();

  for (let move = 0; move < ROW_COUNT; move += 1) {
    assert.equal(dropDisc(game, COLUMN_COUNT - 1), true);
  }

  assert.deepEqual(getLegalColumns(game), [0, 1, 2, 3, 4, 5]);
  assert.equal(chooseRandomLegalColumn(game, () => 0), 0);
  assert.equal(chooseRandomLegalColumn(game, () => 0.999), 5);
});

test("a random legal computer move follows the human move", () => {
  const game = createGame();

  assert.equal(dropDisc(game, 3), true);
  assert.equal(game.currentPlayer, "Yellow");

  const computerColumn = chooseRandomLegalColumn(game, () => 0.5);
  assert.notEqual(computerColumn, null);
  assert.equal(dropDisc(game, computerColumn), true);
  const topDiscRow = game.board.findIndex((row) => row[computerColumn] !== null);
  assert.equal(game.board[topDiscRow][computerColumn], "Yellow");
  assert.equal(game.currentPlayer, "Red");
});

test("level 2 takes an immediate winning move", () => {
  const game = createGame();

  for (const column of [3, 3, 4, 4, 5, 5]) {
    assert.equal(dropDisc(game, column), true);
  }

  const winningColumn = chooseComputerColumn(game, 2, () => 0);

  assert.ok([2, 6].includes(winningColumn));
  assert.equal(dropDisc(game, winningColumn), true);
  assert.equal(game.status, "won");
  assert.equal(game.winner, "Red");
});

test("level 2 blocks an opponent's immediate winning move", () => {
  const game = createGame();

  for (const column of [0, 6, 1, 6, 2]) {
    assert.equal(dropDisc(game, column), true);
  }

  assert.equal(game.currentPlayer, "Yellow");
  assert.equal(chooseComputerColumn(game, 2, () => 0.5), 3);
});

test("level 2 chooses randomly when there is no immediate win or threat", () => {
  const game = createGame();

  assert.equal(chooseComputerColumn(game, 2, () => 0.5), 3);
});

test("rejects unsupported computer levels", () => {
  assert.throws(() => chooseComputerColumn(createGame(), 3), RangeError);
});

test("has no legal computer move after the game ends", () => {
  const game = createGame();

  for (const column of [3, 3, 4, 4, 5, 5, 6]) {
    assert.equal(dropDisc(game, column), true);
  }

  assert.deepEqual(getLegalColumns(game), []);
  assert.equal(chooseRandomLegalColumn(game, () => 0), null);
});

test("randomly assigns the human and computer colors while preserving Red first", () => {
  assert.deepEqual(assignComputerPlayers(() => 0), {
    humanPlayer: "Red",
    computerPlayer: "Yellow",
  });
  assert.deepEqual(assignComputerPlayers(() => 0.9), {
    humanPlayer: "Yellow",
    computerPlayer: "Red",
  });
});
