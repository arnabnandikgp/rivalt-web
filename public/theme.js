// Set the surface before the first paint, including on the standalone brand pages.
(() => {
  const key = "rivalt-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  function saved() {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  function apply(value) {
    const theme = ["dark", "light"].includes(value)
      ? value
      : system.matches
        ? "dark"
        : "light";
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#102823" : "#F3F0E6");
    window.dispatchEvent(new Event("rivalt-theme"));
  }
  apply(saved());
  system.addEventListener("change", () => apply(saved()));
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) apply(saved());
  });
  customElements.define(
    "rivalt-theme",
    class extends HTMLElement {
      connectedCallback() {
        const button = document.createElement("button");
        button.className = "theme-switch";
        button.type = "button";
        this.refresh = () => {
          const target =
            document.documentElement.dataset.theme === "dark"
              ? "light"
              : "dark";
          button.title = button.ariaLabel = "Switch to " + target + " mode";
        };
        button.onclick = () => {
          const next =
            document.documentElement.dataset.theme === "dark"
              ? "light"
              : "dark";
          try {
            localStorage.setItem(key, next);
          } catch {
            /* Still switch this page. */
          }
          apply(next);
        };
        this.replaceChildren(button);
        this.refresh();
        window.addEventListener("rivalt-theme", this.refresh);
      }
      disconnectedCallback() {
        window.removeEventListener("rivalt-theme", this.refresh);
      }
    },
  );
})();
