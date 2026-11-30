(function () {
  "use strict";

  const sidebar = document.querySelector(".docs-layout > .sidebar");
  const relatedNav = sidebar.querySelector(".related-nav");
  const header = document.querySelector(".site-header .header-inner");
  const narrow = window.matchMedia("(max-width: 58rem)");
  const dialog = document.createElement("dialog");
  if (typeof dialog.showModal !== "function") return;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "docs-menu-button docs-menu-trigger";
  trigger.setAttribute("aria-label", "Open navigation");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "docs-menu");
  trigger.setAttribute("aria-expanded", "false");
  trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';

  dialog.id = "docs-menu";
  dialog.className = "docs-menu";
  dialog.setAttribute("aria-labelledby", "docs-menu-title");
  dialog.innerHTML = `
    <div class="docs-menu-header">
      <div class="site-width header-inner">
        <h2 id="docs-menu-title">Navigation</h2>
        <button class="docs-menu-button" type="button" aria-label="Close navigation" autofocus>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>
        </button>
      </div>
    </div>
    <div class="site-width docs-menu-links"></div>`;

  const layout = sidebar.parentElement;
  const menuLinks = dialog.querySelector(".docs-menu-links");
  const closeButton = dialog.querySelector(".docs-menu-button");
  const root = document.documentElement;

  trigger.addEventListener("click", () => {
    if (!narrow.matches || dialog.open) return;
    // Move the existing links so there is one navigation tree on every screen.
    sidebar.prepend(relatedNav);
    menuLinks.append(sidebar);
    trigger.focus({ preventScroll: true });
    dialog.showModal();
    trigger.setAttribute("aria-expanded", "true");
    root.classList.add("docs-menu-open");
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    sidebar.append(relatedNav);
    layout.prepend(sidebar);
    trigger.setAttribute("aria-expanded", "false");
    root.classList.remove("docs-menu-open");
  });

  sidebar.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!dialog.open || !link || event.defaultPrevented ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const href = link.getAttribute("href");
    const target = href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
    dialog.close();
    root.classList.remove("docs-menu-open");
    if (target) {
      // Keep the browser's normal hash navigation and put keyboard focus at the destination.
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  });

  narrow.addEventListener("change", () => {
    if (!narrow.matches && dialog.open) dialog.close();
  });

  header.append(trigger);
  document.body.append(dialog);
  root.classList.add("docs-menu-ready");
})();
