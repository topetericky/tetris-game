(function initInput() {
  let bound = false;
  let control = null;

  function handleKeydown(event) {
    if (!control || control.state.isGameOver) return;

    if (["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "x", "X", " ", "p", "P"].includes(event.key)) {
      event.preventDefault();
    }

    if (control.getPaused() && event.key !== "p" && event.key !== "P") {
      return;
    }

    switch (event.key) {
      case "ArrowLeft":
        window.TetrisCore.tryMove(control.state, -1, 0);
        break;
      case "ArrowRight":
        window.TetrisCore.tryMove(control.state, 1, 0);
        break;
      case "ArrowDown":
        window.TetrisCore.stepDown(control.state);
        break;
      case "ArrowUp":
      case "x":
      case "X":
        window.TetrisCore.tryRotate(control.state);
        break;
      case " ":
        window.TetrisCore.hardDrop(control.state);
        break;
      case "p":
      case "P":
        control.togglePause();
        break;
      default:
        return;
    }

    control.renderAll();
  }

  function bind(nextControl) {
    control = nextControl;
    if (bound) return;

    document.addEventListener("keydown", handleKeydown);
    bound = true;
  }

  window.TetrisInput = { bind };
})();
