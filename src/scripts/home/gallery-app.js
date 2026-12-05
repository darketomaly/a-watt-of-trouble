(() => {
  const slides = [
    {
      src: "/images/gallery/workshop.webp",
      style: "",
      caption: "Grow the farm that powers the city.",
      kind: "Farm area gameplay",
      alt: "Farm area gameplay screenshot",
    },
    {
      src: "/images/gallery/fireflies.webp",
      style: "",
      caption: "Meet the team and manage the market.",
      kind: "Market gameplay",
      alt: "Market gameplay screenshot",
    },
    {
      src: "/images/gallery/office.webp",
      style: "",
      caption: "Every decision begins at the office.",
      kind: "Office hub gameplay",
      alt: "Office hub gameplay screenshot",
    },
    {
      src: "/images/gallery/herbal.png",
      style: "",
      caption: "The neon heart of A Watt of Trouble.",
      kind: "Our logo",
      alt: "A Watt of Trouble neon logo on a transparent background",
    },
  ];

  function init() {
    const picture = document.querySelector("#gallery-picture");
    const galleryImage = document.querySelector("#gallery-image");
    const caption = document.querySelector("#gallery-caption");
    const kind = document.querySelector("#gallery-kind");
    const count = document.querySelector("#gallery-count");
    const previous = document.querySelector("#previous");
    const next = document.querySelector("#next");
    const stage = document.querySelector("#gallery-stage");
    const open = document.querySelector(".gallery-open");
    const thumbs = [...document.querySelectorAll("[data-slide]")];
    const lightbox = document.querySelector("#lightbox");
    const lightboxPicture = document.querySelector("#lightbox-picture");
    const lightboxLabel = document.querySelector("#lightbox-label");
    const lightboxCaption = document.querySelector("#lightbox-caption");
    const closeLightbox = document.querySelector(".close-lightbox");
    const returnButton = document.querySelector("#return");

    if (
      !picture ||
      !galleryImage ||
      !caption ||
      !kind ||
      !count ||
      !previous ||
      !next ||
      !stage ||
      !open ||
      !lightbox ||
      !lightboxPicture ||
      !lightboxLabel ||
      !lightboxCaption ||
      !closeLightbox ||
      thumbs.length === 0
    ) {
      return;
    }

    let current = 0;
    let touchX = null;
    let fadeTimeout = null;
    const fadeDurationMs = 140;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const smoothScrollBehavior = prefersReducedMotion ? "auto" : "smooth";

    function renderLightbox() {
      const slide = slides[current];
      lightboxPicture.className = "lightbox-picture " + slide.style;
      lightboxPicture.replaceChildren();

      const image = document.createElement("img");
      image.src = slide.src;
      image.alt = slide.alt;
      lightboxPicture.append(image);

      lightboxLabel.textContent = slide.kind;
      lightboxCaption.textContent = slide.caption;
    }

    function applySlide() {
      const slide = slides[current];

      picture.className = "gallery-picture " + slide.style;
      galleryImage.src = slide.src;
      galleryImage.alt = slide.alt;
      caption.textContent = slide.caption;
      kind.textContent = slide.kind;
      count.textContent = `${current + 1} / ${slides.length}`;

      thumbs.forEach((thumb, thumbIndex) => {
        const selected = thumbIndex === current;
        thumb.classList.toggle("selected", selected);
        thumb.setAttribute("aria-pressed", String(selected));
      });

      if (lightbox.open) {
        renderLightbox();
      }
    }

    function setSlide(index, options = {}) {
      current = (index + slides.length) % slides.length;

      const animate = options.animate !== false && !prefersReducedMotion;
      if (!animate) {
        if (fadeTimeout !== null) {
          clearTimeout(fadeTimeout);
          fadeTimeout = null;
        }

        galleryImage.classList.remove("is-fading");
        applySlide();
        return;
      }

      if (fadeTimeout !== null) {
        clearTimeout(fadeTimeout);
      }

      galleryImage.classList.add("is-fading");
      fadeTimeout = window.setTimeout(() => {
        fadeTimeout = null;
        applySlide();

        requestAnimationFrame(() => {
          galleryImage.classList.remove("is-fading");
        });
      }, fadeDurationMs);
    }

    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        setSlide(Number(thumb.dataset.slide));
      });
    });

    previous.addEventListener("click", () => setSlide(current - 1));
    next.addEventListener("click", () => setSlide(current + 1));

    open.addEventListener("click", () => {
      renderLightbox();
      lightbox.showModal();
    });

    closeLightbox.addEventListener("click", () => {
      lightbox.close();
    });

    lightbox.addEventListener("close", () => {
      open.focus();
    });

    lightbox.addEventListener("click", (event) => {
      if (event.target !== lightbox) {
        return;
      }

      const box = lightbox.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      ) {
        lightbox.close();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!lightbox.open) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSlide(current - 1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        setSlide(current + 1);
      }
    });

    stage.addEventListener(
      "touchstart",
      (event) => {
        touchX = event.changedTouches[0].screenX;
      },
      { passive: true },
    );

    stage.addEventListener(
      "touchend",
      (event) => {
        if (touchX === null) {
          return;
        }

        const delta = event.changedTouches[0].screenX - touchX;
        if (Math.abs(delta) > 55) {
          setSlide(current + (delta < 0 ? 1 : -1));
        }

        touchX = null;
      },
      { passive: true },
    );

    if (returnButton) {
      returnButton.addEventListener("click", () => {
        const primaryPlayNowButton = document.querySelector("[data-play-now]");
        if (primaryPlayNowButton) {
          primaryPlayNowButton.scrollIntoView({ behavior: smoothScrollBehavior, block: "start" });
          return;
        }

        window.scrollTo({ top: 0, behavior: smoothScrollBehavior });
      });
    }

    setSlide(0, { animate: false });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
