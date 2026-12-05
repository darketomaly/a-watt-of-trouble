const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#nav");
const body = document.body;
const siteContent = document.querySelector("[data-site-content]");
const gameShell = document.querySelector("[data-game-shell]");
const gameFrame = document.querySelector("[data-game-frame]");
const gameShellMessage = document.querySelector("[data-game-shell-message]");
const playNowButtons = document.querySelectorAll("[data-play-now]");
const gameBackButton = document.querySelector("[data-game-back]");
const header = document.querySelector(".header");
const root = document.documentElement;
let hasLoadedGameFrame = false;
let hasGameFrameReportedReady = false;
const gameIframeSource = "/Game/index.html";
const gameReadyMessageType = "awot-game-ready";
const gameErrorMessageType = "awot-game-error";
const gameLoadTimeoutMs = 45000;
const gameLoadTimeoutMessage = "The game is taking longer than expected. If this keeps happening, refresh the page.";
const gameFrameLoadErrorMessage = "We couldn't open the game frame. Please refresh the page and try again.";
const defaultGameLoadErrorMessage = "The game couldn't finish loading. Please refresh the page and try again.";
const gameFrameSizingPassDelaysMs = [0, 120, 450, 1100, 2200];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const smoothScrollBehavior = prefersReducedMotion ? "auto" : "smooth";
const gameTransitionMs = prefersReducedMotion ? 0 : 240;
let isGameActive = false;
let isGameTransitioning = false;
let gameTransitionTimerId = null;
let gameLoadTimeoutTimerId = null;
let gameFrameSizingTimerIds = [];

const clearGameTransitionTimer = () => {
  if (gameTransitionTimerId !== null) {
    window.clearTimeout(gameTransitionTimerId);
    gameTransitionTimerId = null;
  }
};

const clearGameLoadTimeoutTimer = () => {
  if (gameLoadTimeoutTimerId !== null) {
    window.clearTimeout(gameLoadTimeoutTimerId);
    gameLoadTimeoutTimerId = null;
  }
};

const setGameShellMessage = (message) => {
  if (!gameShellMessage) {
    return;
  }

  if (!message) {
    gameShellMessage.textContent = "";
    gameShellMessage.setAttribute("hidden", "");
    return;
  }

  gameShellMessage.textContent = message;
  gameShellMessage.removeAttribute("hidden");
};

const beginGameLoadTimeout = () => {
  clearGameLoadTimeoutTimer();
  gameLoadTimeoutTimerId = window.setTimeout(() => {
    if (hasGameFrameReportedReady) {
      return;
    }

    console.error("Game load timed out while waiting for ready event.");
    stopGameLoadingScreen();
    setGameShellMessage(gameLoadTimeoutMessage);
    gameLoadTimeoutTimerId = null;
  }, gameLoadTimeoutMs);
};

const syncHeaderOffset = () => {
  if (!header) {
    return;
  }
  root.style.setProperty("--header-offset", `${header.offsetHeight}px`);
};

const clearGameFrameSizingTimers = () => {
  gameFrameSizingTimerIds.forEach((timerId) => {
    window.clearTimeout(timerId);
  });
  gameFrameSizingTimerIds = [];
};

const enforceGameFrameSizing = () => {
  if (!gameFrame) {
    return;
  }

  let frameDocument = null;
  try {
    frameDocument = gameFrame.contentDocument;
  } catch {
    return;
  }

  if (!frameDocument) {
    return;
  }

  const frameHtml = frameDocument.documentElement;
  const frameBody = frameDocument.body;
  const gameCanvas = frameDocument.getElementById("unity-canvas");

  if (frameHtml) {
    frameHtml.style.setProperty("width", "100%", "important");
    frameHtml.style.setProperty("height", "100%", "important");
    frameHtml.style.setProperty("overflow", "hidden", "important");
    frameHtml.style.setProperty("background", "#231F20", "important");
  }

  if (frameBody) {
    frameBody.style.setProperty("width", "100%", "important");
    frameBody.style.setProperty("height", "100%", "important");
    frameBody.style.setProperty("margin", "0", "important");
    frameBody.style.setProperty("padding", "0", "important");
    frameBody.style.setProperty("overflow", "hidden", "important");
    frameBody.style.setProperty("background", "#231F20", "important");
    frameBody.style.setProperty("text-align", "left", "important");
  }

  if (gameCanvas) {
    gameCanvas.style.setProperty("display", "block", "important");
    gameCanvas.style.setProperty("width", "100%", "important");
    gameCanvas.style.setProperty("height", "100%", "important");
    gameCanvas.style.setProperty("max-width", "none", "important");
    gameCanvas.style.setProperty("max-height", "none", "important");
    gameCanvas.style.setProperty("position", "static", "important");
    gameCanvas.style.setProperty("left", "auto", "important");
    gameCanvas.style.setProperty("top", "auto", "important");
    gameCanvas.style.setProperty("background", "#231F20", "important");
  }
};

const scheduleGameFrameSizingPasses = () => {
  clearGameFrameSizingTimers();
  gameFrameSizingPassDelaysMs.forEach((delay) => {
    const timerId = window.setTimeout(() => {
      enforceGameFrameSizing();
    }, delay);
    gameFrameSizingTimerIds.push(timerId);
  });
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

if (gameFrame) {
  gameFrame.addEventListener("load", () => {
    scheduleGameFrameSizingPasses();
  });

  gameFrame.addEventListener("error", () => {
    clearGameLoadTimeoutTimer();
    stopGameLoadingScreen();
    setGameShellMessage(gameFrameLoadErrorMessage);
    console.error("Game iframe failed to load.");
  });
}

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
    target.scrollIntoView({ behavior: smoothScrollBehavior, block: "start" });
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
  clearGameLoadTimeoutTimer();
  setGameShellMessage("");
  if (!hasLoadedGameFrame) {
    hasGameFrameReportedReady = false;
    startGameLoadingScreen();
    beginGameLoadTimeout();
    gameFrame.setAttribute("src", gameIframeSource);
    hasLoadedGameFrame = true;
  } else if (hasGameFrameReportedReady) {
    stopGameLoadingScreen();
    scheduleGameFrameSizingPasses();
  } else {
    startGameLoadingScreen();
    beginGameLoadTimeout();
    scheduleGameFrameSizingPasses();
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
  clearGameLoadTimeoutTimer();
  clearGameFrameSizingTimers();
  stopGameLoadingScreen();
  setGameShellMessage("");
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
    clearGameLoadTimeoutTimer();
    setGameShellMessage("");
    stopGameLoadingScreen();
    return;
  }

  if (eventData.type === gameErrorMessageType) {
    const errorMessage = typeof eventData.error === "string" && eventData.error.trim()
      ? eventData.error.trim()
      : defaultGameLoadErrorMessage;
    console.error("Game iframe reported a loading error.", errorMessage);
    clearGameLoadTimeoutTimer();
    stopGameLoadingScreen();
    setGameShellMessage(errorMessage);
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
window.addEventListener("resize", () => {
  syncHeaderOffset();
  if (isGameActive || isGameTransitioning) {
    scheduleGameFrameSizingPasses();
  }
}, { passive: true });
syncHeaderOffset();
updateHeaderScrolledState();
