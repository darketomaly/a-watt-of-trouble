const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#nav");

if (menuToggle && nav) {
  menuToggle.onclick = () => {
    const isOpen = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  };

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.onclick = (event) => {
      const key = anchor.getAttribute("href");
      const target = key ? document.querySelector(key) : null;
      if (!target) {
        return;
      }

      event.preventDefault();
      target.scrollIntoView();
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    };
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.focus();
    }
  });
}

onscroll = () => {
  const header = document.querySelector(".header");
  if (header) {
    header.classList.toggle("scrolled", scrollY > 30);
  }
};
