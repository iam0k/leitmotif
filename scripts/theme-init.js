try {
  var storedTheme = localStorage.getItem("leitmotif-theme");
  if (storedTheme === "light" || storedTheme === "dark") document.documentElement.setAttribute("data-theme", storedTheme);
} catch (e) { void e; }
