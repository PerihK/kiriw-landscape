const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ============ OPENING CURTAIN & HERO CHOREOGRAPHY ============ */
function initCurtain() {
  const curtain = document.querySelector(".curtain");
  if (!curtain) return;

  const alreadySeen = sessionStorage.getItem("kromka_seen") === "1";
  if (reducedMotion.matches || alreadySeen) {
    curtain.remove();
    document.body.classList.remove("hero-pending");
    document.body.classList.add("hero-ready");
    return;
  }

  sessionStorage.setItem("kromka_seen", "1");

  const heroImg = document.querySelector(".cinema-media img");
  const imgReady = heroImg && !heroImg.complete
    ? new Promise((resolve) => {
        heroImg.addEventListener("load", resolve, { once: true });
        heroImg.addEventListener("error", resolve, { once: true });
        window.setTimeout(resolve, 650);
      })
    : Promise.resolve();

  const minDelay = new Promise((resolve) => window.setTimeout(resolve, 720));

  Promise.all([imgReady, minDelay]).then(() => {
    curtain.classList.add("is-leaving");
    window.setTimeout(() => {
      curtain.classList.add("is-done");
      document.body.classList.remove("hero-pending");
      document.body.classList.add("hero-ready");
    }, 180);
    window.setTimeout(() => {
      curtain.remove();
    }, 1350);
  });
}

/* ============ SCROLL-DRIVEN WORD-BY-WORD MANIFESTO ============ */
function initManifesto() {
  const target = document.querySelector("[data-words]");
  if (!target) return;

  const words = target.textContent.trim().split(/\s+/);
  target.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
  const spans = [...target.querySelectorAll(".w")];

  if (reducedMotion.matches) {
    spans.forEach((s) => s.classList.add("is-lit"));
    return;
  }

  let queued = false;
  function update() {
    queued = false;
    const rect = target.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const start = vh * 0.86;
    const end = vh * 0.24;
    const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end + rect.height * 0.45)));
    const litCount = Math.round(progress * spans.length);
    for (let i = 0; i < spans.length; i += 1) {
      spans[i].classList.toggle("is-lit", i < litCount);
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  update();
}

/* ============ STICKY CINEMATIC FOREST WALK ============ */
function initWalk() {
  const track = document.querySelector("[data-walk-track]");
  if (!track) return;

  const frames = [...track.querySelectorAll(".walk-frame")];
  const tabs = [...track.querySelectorAll(".walk-index button")];
  const backBtn = track.querySelector("[data-walk-back]");
  const nextBtn = track.querySelector("[data-walk-next]");
  const counterEl = track.querySelector(".walk-counter");
  const progressBar = track.querySelector(".walk-progress i");
  const statusEl = track.querySelector(".walk-status");

  let activeIndex = -1;
  let prevTimer = 0;

  function setFrame(index, announce = false) {
    if (index === activeIndex || index < 0 || index >= frames.length) return;
    const oldIndex = activeIndex;
    activeIndex = index;

    window.clearTimeout(prevTimer);
    frames.forEach((frame, i) => {
      frame.classList.toggle("is-active", i === index);
      frame.classList.toggle("is-prev", i === oldIndex);
      frame.setAttribute("aria-hidden", String(i !== index));
    });

    if (oldIndex >= 0) {
      prevTimer = window.setTimeout(() => {
        frames[oldIndex]?.classList.remove("is-prev");
      }, 900);
    }

    tabs.forEach((tab, i) => {
      if (i === index) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });

    if (backBtn) backBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === frames.length - 1;
    if (counterEl) counterEl.textContent = `0${index + 1} / 0${frames.length}`;
    if (progressBar) progressBar.style.transform = `scaleX(${(index + 1) / frames.length})`;
    if (announce && statusEl) {
      statusEl.textContent = frames[index].querySelector("h2")?.textContent || "";
    }
  }

  function scrollToFrame(index) {
    const clamped = Math.max(0, Math.min(frames.length - 1, index));
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const ratio = frames.length > 1 ? clamped / (frames.length - 1) : 0;
    // Aim right into the heart of each chapter's scroll band
    const targetY = trackTop + scrollable * Math.min(0.99, Math.max(0.01, ratio));
    if (typeof window.kiriwScrollTo === "function") {
      window.kiriwScrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: reducedMotion.matches ? "auto" : "smooth" });
    }
    setFrame(clamped, true);
  }

  let queued = false;
  function syncFromScroll() {
    queued = false;
    if (reducedMotion.matches) return;
    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
    const index = Math.min(frames.length - 1, Math.floor(progress * frames.length));
    setFrame(index, false);
    if (progressBar) {
      const continuous = Math.max(1 / frames.length, progress);
      progressBar.style.transform = `scaleX(${continuous.toFixed(4)})`;
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(syncFromScroll);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => scrollToFrame(i));
  });
  backBtn?.addEventListener("click", () => scrollToFrame(activeIndex - 1));
  nextBtn?.addEventListener("click", () => scrollToFrame(activeIndex + 1));

  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToFrame(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToFrame(activeIndex - 1);
    }
  });

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });

  setFrame(0, false);
  syncFromScroll();
}

/* ============ INTERACTIVE ARCHITECTURAL MAQUETTE ============ */
function initMaquette() {
  const plot = document.querySelector("[data-plot]");
  if (!plot) return;

  const controls = [...plot.querySelectorAll("[data-layer]")];
  const notes = [...plot.querySelectorAll("[data-note]")];

  function activate(layer) {
    plot.dataset.layer = layer;
    controls.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.layer === layer));
    });
    notes.forEach((note) => {
      note.hidden = note.dataset.note !== layer;
    });
  }

  controls.forEach((btn) => {
    btn.addEventListener("click", () => activate(btn.dataset.layer));
  });

  activate(plot.dataset.layer || "route");
}

initCurtain();
initManifesto();
initWalk();
initMaquette();
