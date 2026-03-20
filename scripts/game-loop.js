(function initGameLoop() {
  function createLoop(state, handlers) {
    let running = false;
    let paused = false;
    let accumulator = 0;
    let lastTime = 0;
    let rafId = 0;

    function currentDropMs() {
      const base = 800;
      const reduced = (state.level - 1) * 60;
      return Math.max(120, base - reduced);
    }

    function frame(timestamp) {
      if (!running) return;

      if (!lastTime) lastTime = timestamp;
      const delta = timestamp - lastTime;
      lastTime = timestamp;

      if (!paused && !state.isGameOver) {
        accumulator += delta;

        if (accumulator >= currentDropMs()) {
          accumulator = 0;
          window.TetrisCore.stepDown(state);
          handlers.onStateChange();

          if (state.isGameOver) {
            handlers.onGameOver();
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    }

    return {
      start() {
        if (running) return;
        running = true;
        paused = false;
        accumulator = 0;
        lastTime = 0;
        rafId = window.requestAnimationFrame(frame);
      },
      stop() {
        running = false;
        window.cancelAnimationFrame(rafId);
      },
      togglePause() {
        if (state.isGameOver) return paused;
        paused = !paused;
        handlers.onPauseChange(paused);
        return paused;
      },
      isPaused() {
        return paused;
      },
      forceTick() {
        if (paused || state.isGameOver) return;
        window.TetrisCore.stepDown(state);
        handlers.onStateChange();
        if (state.isGameOver) {
          handlers.onGameOver();
        }
      },
    };
  }

  window.TetrisLoop = { createLoop };
})();
