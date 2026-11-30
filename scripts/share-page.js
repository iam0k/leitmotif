(function () {
  "use strict";

  const shareButton = document.getElementById("sharePage");
  const shareStatus = document.getElementById("shareStatus");
  let shareStatusTimer;

  function showShareStatus(message) {
    clearTimeout(shareStatusTimer);
    shareStatus.textContent = message;
    shareStatusTimer = setTimeout(() => { shareStatus.textContent = ""; }, 4000);
  }

  shareButton.addEventListener("click", async () => {
    const url = new URL(window.location.href);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      showShareStatus("Share will be available when Leitmotif is online.");
      return;
    }
    url.search = "";
    url.hash = "";

    if (navigator.share) {
      try {
        await navigator.share({ title: "Leitmotif", url: url.href });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url.href);
        showShareStatus("Link copied.");
        return;
      } catch {
        // The browser can deny clipboard access.
      }
    }
    showShareStatus("Copy the page address to share Leitmotif.");
  });
})();
