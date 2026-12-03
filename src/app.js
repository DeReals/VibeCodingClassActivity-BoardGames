import {
  COLUMN_COUNT,
  ROW_COUNT,
  assignComputerPlayers,
  chooseComputerColumn,
  createGame,
  dropDisc,
} from "./connect-four.js";

const COMPUTER_TURN_DELAY_MS = 500;

let game = createGame();
let humanPlayer = "Red";
let computerPlayer = "Yellow";
let computerTurnTimer = null;
let isComputerThinking = false;
const boardElement = document.querySelector("#board");
const statusElement = document.querySelector("#game-status");
const modeElement = document.querySelector("#game-mode");
const computerLevelControl = document.querySelector("#computer-level-control");
const computerLevelElement = document.querySelector("#computer-level");
const hintElement = document.querySelector("#game-hint");
const restartButton = document.querySelector("#restart-button");
const cells = Array.from({ length: ROW_COUNT }, () => Array(COLUMN_COUNT));
const columnButtons = [];

for (let column = 0; column < COLUMN_COUNT; column += 1) {
  const button = document.createElement("button");
  button.className = "board-column";
  button.type = "button";
  button.dataset.column = String(column + 1);
  button.setAttribute("aria-label", `Drop a disc in column ${column + 1}`);
  button.addEventListener("click", () => playColumn(column));
  boardElement.append(button);
  columnButtons.push(button);

  for (let row = 0; row < ROW_COUNT; row += 1) {
    const cell = document.createElement("div");
    const disc = document.createElement("span");
    cell.className = "cell";
    cell.setAttribute("aria-hidden", "true");
    disc.className = "disc";
    cell.append(disc);
    button.append(cell);
    cells[row][column] = { cell, disc };
  }
}

modeElement.addEventListener("change", () => {
  startNewGame();
});
computerLevelElement.addEventListener("change", () => {
  startNewGame();
});
restartButton.addEventListener("click", startNewGame);

function playColumn(column) {
  if (!dropDisc(game, column)) {
    if (game.status !== "playing") {
      return;
    }

    statusElement.textContent = `Column ${column + 1} is full. ${game.currentPlayer} may choose again.`;
    return;
  }

  if (
    modeElement.value === "computer" &&
    game.status === "playing" &&
    game.currentPlayer === computerPlayer
  ) {
    scheduleComputerTurn();
    return;
  }

  renderBoard();
  updateStatus();
}

function startNewGame() {
  if (computerTurnTimer !== null) {
    window.clearTimeout(computerTurnTimer);
    computerTurnTimer = null;
  }
  isComputerThinking = false;
  game = createGame();
  humanPlayer = "Red";
  computerPlayer = "Yellow";

  if (modeElement.value === "computer") {
    ({ humanPlayer, computerPlayer } = assignComputerPlayers());
    if (game.currentPlayer === computerPlayer) {
      scheduleComputerTurn();
      return;
    }
  }

  renderBoard();
  updateStatus();
}

function scheduleComputerTurn() {
  isComputerThinking = true;
  renderBoard();
  statusElement.dataset.player = game.currentPlayer.toLowerCase();
  statusElement.textContent = `Computer (${game.currentPlayer}) is thinking...`;

  computerTurnTimer = window.setTimeout(() => {
    computerTurnTimer = null;
    playComputerMove();
    isComputerThinking = false;
    renderBoard();
    updateStatus();
  }, COMPUTER_TURN_DELAY_MS);
}

function playComputerMove() {
  const computerColumn = chooseComputerColumn(
    game,
    Number(computerLevelElement.value),
  );
  if (computerColumn === null || !dropDisc(game, computerColumn)) {
    throw new Error("Computer could not make a legal move.");
  }
}

function updateStatus() {
  if (game.status === "won") {
    statusElement.dataset.state = "won";
    statusElement.dataset.player = game.winner.toLowerCase();
    statusElement.textContent = `${game.winner} wins! Four in a row.`;
  } else if (game.status === "draw") {
    statusElement.dataset.state = "draw";
    statusElement.dataset.player = "draw";
    statusElement.textContent = "It's a draw.";
  } else {
    statusElement.dataset.state = "playing";
    statusElement.dataset.player = game.currentPlayer.toLowerCase();
    if (modeElement.value === "computer") {
      const activePlayer =
        game.currentPlayer === humanPlayer ? "Your turn" : "Computer's turn";
      statusElement.textContent = `${activePlayer} (${game.currentPlayer}). You are ${humanPlayer}.`;
    } else {
      statusElement.textContent = `${game.currentPlayer}'s turn.`;
    }
  }
}

function renderBoard() {
  computerLevelControl.hidden = modeElement.value !== "computer";
  columnButtons.forEach((button) => {
    button.disabled = game.status !== "playing" || isComputerThinking;
  });

  const winningPositions = new Set(
    game.winningCells.map(({ row, column }) => `${row},${column}`),
  );

  for (let row = 0; row < ROW_COUNT; row += 1) {
    for (let column = 0; column < COLUMN_COUNT; column += 1) {
      const player = game.board[row][column];
      const { cell, disc } = cells[row][column];
      disc.classList.toggle("disc--red", player === "Red");
      disc.classList.toggle("disc--yellow", player === "Yellow");
      disc.classList.toggle(
        "disc--winning",
        winningPositions.has(`${row},${column}`),
      );
    }
  }

  for (let column = 0; column < COLUMN_COUNT; column += 1) {
    const columnContents = Array.from(
      { length: ROW_COUNT },
      (_, offset) => game.board[ROW_COUNT - 1 - offset][column] ?? "empty",
    );
    columnButtons[column].setAttribute(
      "aria-label",
      `Drop a disc in column ${column + 1}. From bottom to top: ${columnContents.join(", ")}.`,
    );
  }

  hintElement.textContent =
    modeElement.value === "computer"
      ? `You are ${humanPlayer}; the computer is ${computerPlayer} (Level ${computerLevelElement.value}). Red always moves first. Changing mode starts a new game.`
      : "Click anywhere in a column to drop your disc. Changing mode starts a new game.";
}

renderBoard();
updateStatus();
