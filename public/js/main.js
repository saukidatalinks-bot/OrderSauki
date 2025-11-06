document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector("[data-toggle='nav']");
  const nav = document.querySelector("[data-nav]");

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      nav.classList.toggle("show");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("show");
      });
    });

    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target) && event.target !== navToggle) {
        nav.classList.remove("show");
      }
    });
  }

  const footerCopy = document.getElementById("footerCopy");
  if (footerCopy) {
    const baseCopy = "Sauki Data Links — Developed by Abdallah Nangere";
    footerCopy.textContent = `© ${new Date().getFullYear()} ${baseCopy}`;
  }
});

