(function initHighscoresModule() {
  const KEY = "tetris-highscores";
  const MAX_SCORES = 10;

  function readScores() {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function writeScores(scores) {
    localStorage.setItem(KEY, JSON.stringify(scores));
  }

  function addScore(name, score, lines, level) {
    const cleanName = (name || "Player").trim().slice(0, 12) || "Player";
    const next = [
      ...readScores(),
      {
        name: cleanName,
        score,
        lines,
        level,
        createdAt: new Date().toISOString(),
      },
    ]
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_SCORES);

    writeScores(next);
    return next;
  }

  function clearScores() {
    localStorage.removeItem(KEY);
  }

  function renderHighscores() {
    const list = document.getElementById("highscoresList");
    const clearButton = document.getElementById("clearScoresBtn");
    if (!list) return;

    const scores = readScores();
    list.innerHTML = "";

    if (!scores.length) {
      const item = document.createElement("li");
      item.textContent = "No scores yet. Play a game!";
      list.appendChild(item);
    } else {
      scores.forEach((entry) => {
        const item = document.createElement("li");
        item.textContent = `${entry.name} - ${entry.score} pts (L${entry.level}, ${entry.lines} lines)`;
        list.appendChild(item);
      });
    }

    if (clearButton) {
      clearButton.addEventListener("click", () => {
        clearScores();
        renderHighscores();
      });
    }
  }

  window.TetrisHighscores = {
    addScore,
    readScores,
    renderHighscores,
  };

  renderHighscores();
})();
