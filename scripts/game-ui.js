(function initGameUI() {
  function bootGamePage() {
    const boardCanvas = document.getElementById("board");
    if (!boardCanvas) return;

    const nextCanvas = document.getElementById("next");
    const scoreEl = document.getElementById("score");
    const linesEl = document.getElementById("lines");
    const levelEl = document.getElementById("level");
    const statusEl = document.getElementById("status");
    const pauseBtn = document.getElementById("pauseBtn");
    const restartBtn = document.getElementById("restartBtn");

    const boardCtx = boardCanvas.getContext("2d");
    const nextCtx = nextCanvas.getContext("2d");

    const TILE = 30;
    const NEXT_TILE = 24;

    let state = window.TetrisCore.createState();
    let loop;

    const colorVarByType = {
      I: "--piece-i",
      O: "--piece-o",
      T: "--piece-t",
      S: "--piece-s",
      Z: "--piece-z",
      J: "--piece-j",
      L: "--piece-l",
    };

    function cssVar(name) {
      return getComputedStyle(document.body).getPropertyValue(name).trim();
    }

    function drawCell(ctx, x, y, fill, size) {
      ctx.fillStyle = fill;
      ctx.fillRect(x * size, y * size, size - 1, size - 1);
    }

    function drawBoard() {
      boardCtx.clearRect(0, 0, boardCanvas.width, boardCanvas.height);
      boardCtx.fillStyle = cssVar("--grid");
      boardCtx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);

      for (let y = 0; y < state.board.length; y += 1) {
        for (let x = 0; x < state.board[y].length; x += 1) {
          const cell = state.board[y][x];
          if (!cell) continue;
          drawCell(boardCtx, x, y, cssVar(colorVarByType[cell]), TILE);
        }
      }

      const { active } = state;
      for (let y = 0; y < active.shape.length; y += 1) {
        for (let x = 0; x < active.shape[y].length; x += 1) {
          if (!active.shape[y][x]) continue;
          drawCell(boardCtx, active.x + x, active.y + y, cssVar(colorVarByType[active.type]), TILE);
        }
      }
    }

    function drawNext() {
      nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
      nextCtx.fillStyle = cssVar("--grid");
      nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);

      const shape = window.TetrisCore.SHAPES[state.nextType];
      const offsetX = Math.floor((4 - shape[0].length) / 2);
      const offsetY = Math.floor((4 - shape.length) / 2);

      for (let y = 0; y < shape.length; y += 1) {
        for (let x = 0; x < shape[y].length; x += 1) {
          if (!shape[y][x]) continue;
          drawCell(nextCtx, x + offsetX, y + offsetY, cssVar(colorVarByType[state.nextType]), NEXT_TILE);
        }
      }
    }

    function updateHud() {
      scoreEl.textContent = String(state.score);
      linesEl.textContent = String(state.lines);
      levelEl.textContent = String(state.level);
    }

    function renderAll() {
      updateHud();
      drawBoard();
      drawNext();
    }

    function onGameOver() {
      statusEl.textContent = "Game over!";
      pauseBtn.disabled = true;

      const name = window.prompt("Game over! Enter your name for highscores:", "Player");
      if (window.TetrisHighscores) {
        window.TetrisHighscores.addScore(name, state.score, state.lines, state.level);
      }
    }

    function setupNewGame() {
      if (loop) loop.stop();

      state = window.TetrisCore.createState();
      pauseBtn.disabled = false;
      pauseBtn.textContent = "Pause";
      statusEl.textContent = "Use keyboard controls to play.";

      loop = window.TetrisLoop.createLoop(state, {
        onStateChange: renderAll,
        onGameOver,
        onPauseChange: (paused) => {
          statusEl.textContent = paused ? "Paused" : "Playing";
          pauseBtn.textContent = paused ? "Resume" : "Pause";
        },
      });

      window.TetrisInput.bind({
        state,
        renderAll,
        getPaused: () => loop.isPaused(),
        togglePause: () => loop.togglePause(),
      });

      renderAll();
      loop.start();
    }

    pauseBtn.addEventListener("click", () => {
      if (!loop) return;
      loop.togglePause();
    });

    restartBtn.addEventListener("click", () => {
      setupNewGame();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && loop && !loop.isPaused()) {
        loop.togglePause();
      }
    });

    setupNewGame();
  }

  window.addEventListener("load", bootGamePage);
})();
