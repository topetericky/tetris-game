(function initGameCore() {
  const WIDTH = 10;
  const HEIGHT = 20;

  const SHAPES = {
    I: [[1, 1, 1, 1]],
    O: [
      [1, 1],
      [1, 1],
    ],
    T: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    S: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    Z: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    J: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    L: [
      [0, 0, 1],
      [1, 1, 1],
    ],
  };

  const PIECES = Object.keys(SHAPES);

  function createEmptyBoard() {
    return Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(0));
  }

  function cloneShape(shape) {
    return shape.map((row) => [...row]);
  }

  function rotateClockwise(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));

    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        rotated[x][rows - 1 - y] = matrix[y][x];
      }
    }

    return rotated;
  }

  function randomPieceType() {
    return PIECES[Math.floor(Math.random() * PIECES.length)];
  }

  function pieceForType(type) {
    return {
      type,
      shape: cloneShape(SHAPES[type]),
      x: 0,
      y: 0,
    };
  }

  function spawnPiece(type) {
    const piece = pieceForType(type || randomPieceType());
    piece.x = Math.floor((WIDTH - piece.shape[0].length) / 2);
    piece.y = 0;
    return piece;
  }

  function collides(board, piece, offsetX = 0, offsetY = 0, testShape) {
    const shape = testShape || piece.shape;

    for (let y = 0; y < shape.length; y += 1) {
      for (let x = 0; x < shape[y].length; x += 1) {
        if (!shape[y][x]) continue;

        const boardX = piece.x + x + offsetX;
        const boardY = piece.y + y + offsetY;

        if (boardX < 0 || boardX >= WIDTH || boardY >= HEIGHT) return true;
        if (boardY >= 0 && board[boardY][boardX]) return true;
      }
    }

    return false;
  }

  function mergePiece(board, piece) {
    for (let y = 0; y < piece.shape.length; y += 1) {
      for (let x = 0; x < piece.shape[y].length; x += 1) {
        if (!piece.shape[y][x]) continue;

        const boardY = piece.y + y;
        const boardX = piece.x + x;
        if (boardY >= 0 && boardY < HEIGHT && boardX >= 0 && boardX < WIDTH) {
          board[boardY][boardX] = piece.type;
        }
      }
    }
  }

  function clearLines(board) {
    let cleared = 0;

    for (let y = board.length - 1; y >= 0; y -= 1) {
      if (board[y].every((cell) => cell !== 0)) {
        board.splice(y, 1);
        board.unshift(Array(WIDTH).fill(0));
        cleared += 1;
        y += 1;
      }
    }

    return cleared;
  }

  function scoreForLines(lines) {
    const table = [0, 100, 300, 500, 800];
    return table[lines] || lines * 200;
  }

  function createState() {
    const board = createEmptyBoard();
    const nextType = randomPieceType();
    const active = spawnPiece(randomPieceType());

    return {
      board,
      active,
      nextType,
      score: 0,
      lines: 0,
      level: 1,
      isGameOver: false,
    };
  }

  function tryMove(state, dx, dy) {
    if (state.isGameOver) return false;
    if (collides(state.board, state.active, dx, dy)) return false;

    state.active.x += dx;
    state.active.y += dy;
    return true;
  }

  function tryRotate(state) {
    if (state.isGameOver) return false;

    const rotated = rotateClockwise(state.active.shape);
    if (!collides(state.board, state.active, 0, 0, rotated)) {
      state.active.shape = rotated;
      return true;
    }

    if (!collides(state.board, state.active, -1, 0, rotated)) {
      state.active.x -= 1;
      state.active.shape = rotated;
      return true;
    }

    if (!collides(state.board, state.active, 1, 0, rotated)) {
      state.active.x += 1;
      state.active.shape = rotated;
      return true;
    }

    return false;
  }

  function lockAndSpawn(state) {
    mergePiece(state.board, state.active);

    const cleared = clearLines(state.board);
    if (cleared > 0) {
      state.lines += cleared;
      state.score += scoreForLines(cleared) * state.level;
      state.level = 1 + Math.floor(state.lines / 10);
    }

    state.active = spawnPiece(state.nextType);
    state.nextType = randomPieceType();

    if (collides(state.board, state.active, 0, 0)) {
      state.isGameOver = true;
    }
  }

  function stepDown(state) {
    if (state.isGameOver) return false;

    const moved = tryMove(state, 0, 1);
    if (moved) return true;

    lockAndSpawn(state);
    return false;
  }

  function hardDrop(state) {
    if (state.isGameOver) return;

    while (tryMove(state, 0, 1)) {
      state.score += 1;
    }

    lockAndSpawn(state);
  }

  window.TetrisCore = {
    WIDTH,
    HEIGHT,
    SHAPES,
    createState,
    tryMove,
    tryRotate,
    stepDown,
    hardDrop,
  };
})();
