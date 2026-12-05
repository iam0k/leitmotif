(function () {
  "use strict";

  const COPIED_STATUS_MS = 2000;

  for (const box of document.querySelectorAll(".experiment-code")) {
    const code = box.querySelector("code");
    const button = box.querySelector(".code-copy-button");
    const status = box.querySelector(".code-copy-status");
    let resetTimer;

    button.addEventListener("click", async () => {
      clearTimeout(resetTimer);
      button.removeAttribute("data-copied");
      status.removeAttribute("data-error");
      status.textContent = "";

      try {
        if (!navigator.clipboard) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(code.textContent);
        button.setAttribute("data-copied", "");
        status.textContent = "Code copied.";
        resetTimer = setTimeout(() => {
          button.removeAttribute("data-copied");
          status.textContent = "";
        }, COPIED_STATUS_MS);
      } catch {
        status.setAttribute("data-error", "");
        status.textContent = "Couldn’t copy. Select and copy the code manually.";
      }
    });

    button.hidden = false;
  }
})();
