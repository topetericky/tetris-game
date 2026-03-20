(function initTheme() {
  const THEME_KEY = "tetris-theme";
  const select = document.getElementById("themeSelect");
  const savedTheme = localStorage.getItem(THEME_KEY) || "neon-cyan";

  document.body.dataset.theme = savedTheme;

  if (select) {
    select.value = savedTheme;
    select.addEventListener("change", (event) => {
      const nextTheme = event.target.value;
      document.body.dataset.theme = nextTheme;
      localStorage.setItem(THEME_KEY, nextTheme);
    });
  }
})();
