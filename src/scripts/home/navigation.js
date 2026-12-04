const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#nav");
const body = document.body;
const siteContent = document.querySelector("[data-site-content]");
const gameShell = document.querySelector("[data-game-shell]");
const gameFrame = document.querySelector("[data-game-frame]");
const playNowButtons = document.querySelectorAll("[data-play-now]");
const gameBackButton = document.querySelector("[data-game-back]");
const header = document.querySelector(".header");
const root = document.documentElement;
let hasLoadedGameFrame = false;
let hasGameFrameReportedReady = false;
const gameIframeSource = "/Game/index.html";
const gameReadyMessageType = "awot-game-ready";
const gameErrorMessageType = "awot-game-error";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const gameTransitionMs = prefersReducedMotion ? 0 : 240;
let isGameActive = false;
let isGameTransitioning = false;
let gameTransitionTimerId = null;

const clearGameTransitionTimer = () => {
  if (gameTransitionTimerId !== null) {
    window.clearTimeout(gameTransitionTimerId);
    gameTransitionTimerId = null;
  }
};

const syncHeaderOffset = () => {
  if (!header) {
    return;
  }
  root.style.setProperty("--header-offset", `${header.offsetHeight}px`);
};

const startGameLoadingScreen = () => {
  if (!gameShell) {
    return;
  }
  gameShell.classList.add("is-loading");
  gameShell.setAttribute("aria-busy", "true");
};

const stopGameLoadingScreen = () => {
  if (!gameShell) {
    return;
  }
  gameShell.classList.remove("is-loading");
  gameShell.setAttribute("aria-busy", "false");
};

if (menuToggle && nav) {
  menuToggle.onclick = () => {
    const isOpen = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  };
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.onclick = (event) => {
    const key = anchor.getAttribute("href");
    const targetId = key ? key.slice(1) : "";
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) {
      return;
    }

    event.preventDefault();
    target.scrollIntoView();
    if (nav && menuToggle) {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  };
});

if (menuToggle && nav) {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.focus();
    }
  });
}

const showGame = () => {
  if (!siteContent || !gameShell || !gameFrame || isGameActive || isGameTransitioning) {
    return;
  }

  isGameTransitioning = true;
  clearGameTransitionTimer();
  if (!hasLoadedGameFrame) {
    hasGameFrameReportedReady = false;
    startGameLoadingScreen();
    gameFrame.setAttribute("src", gameIframeSource);
    hasLoadedGameFrame = true;
  } else if (hasGameFrameReportedReady) {
    stopGameLoadingScreen();
  } else {
    startGameLoadingScreen();
  }

  body.classList.add("game-transitioning");
  siteContent.removeAttribute("hidden");
  gameShell.removeAttribute("hidden");
  gameShell.setAttribute("aria-hidden", "false");
  if (gameBackButton) {
    gameBackButton.removeAttribute("hidden");
  }
  if (siteContent) {
    siteContent.scrollTop = 0;
  } else {
    window.scrollTo(0, 0);
  }

  window.requestAnimationFrame(() => {
    body.classList.add("game-active");
    gameTransitionTimerId = window.setTimeout(() => {
      siteContent.setAttribute("hidden", "");
      body.classList.remove("game-transitioning");
      isGameActive = true;
      isGameTransitioning = false;
      gameTransitionTimerId = null;
    }, gameTransitionMs);
  });
};

const hideGame = () => {
  if (!siteContent || !gameShell || !isGameActive || isGameTransitioning) {
    return;
  }

  isGameTransitioning = true;
  clearGameTransitionTimer();
  stopGameLoadingScreen();
  body.classList.add("game-transitioning");
  siteContent.removeAttribute("hidden");
  body.classList.remove("game-active");
  gameTransitionTimerId = window.setTimeout(() => {
    gameShell.setAttribute("hidden", "");
    gameShell.setAttribute("aria-hidden", "true");
    if (gameBackButton) {
      gameBackButton.setAttribute("hidden", "");
    }
    body.classList.remove("game-transitioning");
    isGameActive = false;
    isGameTransitioning = false;
    gameTransitionTimerId = null;
  }, gameTransitionMs);
};

playNowButtons.forEach((button) => {
  button.addEventListener("click", showGame);
});

if (gameBackButton) {
  gameBackButton.addEventListener("click", hideGame);
}

window.addEventListener("message", (event) => {
  if (!gameFrame || event.origin !== window.location.origin || event.source !== gameFrame.contentWindow) {
    return;
  }

  const eventData = event.data;
  if (!eventData || typeof eventData !== "object" || !("type" in eventData)) {
    return;
  }

  if (eventData.type === gameReadyMessageType) {
    hasGameFrameReportedReady = true;
    stopGameLoadingScreen();
    return;
  }

  if (eventData.type === gameErrorMessageType) {
    console.error("Game iframe reported a loading error.", eventData.error || "Unknown error");
    stopGameLoadingScreen();
  }
});

const updateHeaderScrolledState = () => {
  if (!header) {
    return;
  }
  const yOffset = siteContent ? siteContent.scrollTop : window.scrollY;
  header.classList.toggle("scrolled", yOffset > 30);
};

if (siteContent) {
  siteContent.addEventListener("scroll", updateHeaderScrolledState, { passive: true });
}
window.addEventListener("scroll", updateHeaderScrolledState, { passive: true });
window.addEventListener("resize", syncHeaderOffset, { passive: true });
syncHeaderOffset();
updateHeaderScrolledState();
