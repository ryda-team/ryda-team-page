const reveals = document.querySelectorAll(".reveal");

const themeToggle = document.querySelector(".theme-toggle");
const savedTheme = localStorage.getItem("ryda-theme");
const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
const initialTheme = savedTheme || preferredTheme;

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const darkEnabled = theme === "dark";
  themeToggle?.setAttribute("aria-label", darkEnabled ? "Включить светлую тему" : "Включить темную тему");
  themeToggle?.setAttribute("title", darkEnabled ? "Включить светлую тему" : "Включить темную тему");
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    darkEnabled ? "#07101f" : "#f7f9fd"
  );
}

applyTheme(initialTheme);

themeToggle?.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem("ryda-theme", nextTheme);
});

document.querySelectorAll(".project-card").forEach((card) => {
  card.addEventListener("click", (event) => {
    if (!card.getAttribute("href")) {
      event.preventDefault();
    }
  });
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  reveals.forEach((element) => observer.observe(element));
} else {
  reveals.forEach((element) => element.classList.add("is-visible"));
}
