export const ROW_COUNT = 6;
export const COLUMN_COUNT = 7;

const PLAYERS = ["Red", "Yellow"];

export function createGame() {
  return {
    board: Array.from({ length: ROW_COUNT }, () => Array(COLUMN_COUNT).fill(null)),
    currentPlayer: PLAYERS[0],
    moveCount: 0,
    status: "playing",
    winner: null,
    winningCells: [],
  };
}

export function assignComputerPlayers(random = Math.random) {
  const humanPlayer = random() < 0.5 ? "Red" : "Yellow";
  const computerPlayer = humanPlayer === "Red" ? "Yellow" : "Red";
  return { humanPlayer, computerPlayer };
}

export function dropDisc(game, column) {
  if (
    game.status !== "playing" ||
    !Number.isInteger(column) ||
    column < 0 ||
    column >= COLUMN_COUNT
  ) {
    return false;
  }

  for (let row = ROW_COUNT - 1; row >= 0; row -= 1) {
    if (game.board[row][column] === null) {
      const player = game.currentPlayer;
      game.board[row][column] = player;
      game.moveCount += 1;
      const winningCells = findWinningCells(game.board, row, column, player);

      if (winningCells.length > 0) {
        game.status = "won";
        game.winner = player;
        game.winningCells = winningCells;
      } else if (game.moveCount === ROW_COUNT * COLUMN_COUNT) {
        game.status = "draw";
      } else {
        game.currentPlayer = player === PLAYERS[0] ? PLAYERS[1] : PLAYERS[0];
      }

      return true;
    }
  }

  return false;
}

export function getLegalColumns(game) {
  if (game.status !== "playing") {
    return [];
  }

  return Array.from({ length: COLUMN_COUNT }, (_, column) => column).filter(
    (column) => game.board[0][column] === null,
  );
}

export function chooseRandomLegalColumn(game, random = Math.random) {
  const legalColumns = getLegalColumns(game);

  if (legalColumns.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(random() * legalColumns.length);
  return legalColumns[randomIndex];
}

export function chooseComputerColumn(game, level, random = Math.random) {
  if (level === 1) {
    return chooseRandomLegalColumn(game, random);
  }
  if (level !== 2) {
    throw new RangeError("Computer level must be 1 or 2.");
  }

  const legalColumns = getLegalColumns(game);
  const winningColumn = legalColumns.find((column) =>
    wouldWinInColumn(game.board, column, game.currentPlayer),
  );
  if (winningColumn !== undefined) {
    return winningColumn;
  }

  const opponent = game.currentPlayer === PLAYERS[0] ? PLAYERS[1] : PLAYERS[0];
  const blockingColumn = legalColumns.find((column) =>
    wouldWinInColumn(game.board, column, opponent),
  );
  if (blockingColumn !== undefined) {
    return blockingColumn;
  }

  return chooseRandomLegalColumn(game, random);
}

function wouldWinInColumn(board, column, player) {
  const simulatedBoard = board.map((row) => [...row]);

  for (let row = ROW_COUNT - 1; row >= 0; row -= 1) {
    if (simulatedBoard[row][column] === null) {
      simulatedBoard[row][column] = player;
      return findWinningCells(simulatedBoard, row, column, player).length > 0;
    }
  }

  return false;
}

function findWinningCells(board, row, column, player) {
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  const winningCells = new Map();

  for (const [rowStep, columnStep] of directions) {
    const line = [
      ...getCellsInDirection(
        board,
        row,
        column,
        player,
        -rowStep,
        -columnStep,
      ).reverse(),
      { row, column },
      ...getCellsInDirection(
        board,
        row,
        column,
        player,
        rowStep,
        columnStep,
      ),
    ];

    if (line.length >= 4) {
      for (const cell of line) {
        winningCells.set(`${cell.row},${cell.column}`, cell);
      }
    }
  }

  return [...winningCells.values()];
}

function getCellsInDirection(board, row, column, player, rowStep, columnStep) {
  const cells = [];
  let nextRow = row + rowStep;
  let nextColumn = column + columnStep;

  while (
    nextRow >= 0 &&
    nextRow < ROW_COUNT &&
    nextColumn >= 0 &&
    nextColumn < COLUMN_COUNT &&
    board[nextRow][nextColumn] === player
  ) {
    cells.push({ row: nextRow, column: nextColumn });
    nextRow += rowStep;
    nextColumn += columnStep;
  }

  return cells;
}

