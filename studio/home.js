const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

function bindWalk(walk) {
  const section = walk.parentElement;
  const frames = [...walk.querySelectorAll(".walk-frame")];
  const links = [...walk.querySelectorAll(".walk-index a")];
  const back = walk.querySelector("[data-walk-back]");
  const next = walk.querySelector("[data-walk-next]");
  const onward = walk.querySelector(".walk-onward");
  const status = walk.querySelector(".walk-status");

  let current = -1;
  let transitionTimer;
  let wheelTimer;
  let wheelDelta = 0;
  let wheelConsumed = false;
  let touch = null;

  function canTurn(direction) {
    return current + direction >= 0 && current + direction < frames.length;
  }

  function display(index, announce = true) {
    if (index === current) return;

    window.clearTimeout(transitionTimer);
    const previous = frames[current];
    current = index;

    frames.forEach((frame, position) => {
      const active = position === index;
      frame.classList.toggle("is-active", active);
      frame.classList.toggle("is-leaving", frame === previous && !motionPreference.matches);
      frame.inert = !active;
      frame.setAttribute("aria-hidden", String(!active));
    });

    links.forEach((link, position) => {
      if (position === index) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });

    back.disabled = index === 0;
    next.disabled = index === frames.length - 1;
    onward.hidden = index !== frames.length - 1;

    if (announce) status.textContent = frames[index].querySelector("h2").textContent;
    if (previous && !motionPreference.matches) {
      transitionTimer = window.setTimeout(() => previous.classList.remove("is-leaving"), 550);
    }
  }

  function align() {
    if (Math.abs(section.getBoundingClientRect().top) < 3) return;
    section.scrollIntoView({ block: "start", behavior: motionPreference.matches ? "instant" : "smooth" });
  }

  function readyForGesture() {
    const { top, bottom } = walk.getBoundingClientRect();
    const viewport = window.visualViewport?.height ?? window.innerHeight;
    return top <= viewport * .23 && bottom >= viewport * .75;
  }

  function turn(direction) {
    if (!canTurn(direction)) return false;
    display(current + direction);
    align();
    return true;
  }

  function hashScene() {
    const index = frames.findIndex((frame) => `#${frame.id}` === location.hash);
    if (index < 0) return false;
    display(index, false);
    window.requestAnimationFrame(() => section.scrollIntoView({ block: "start", behavior: "instant" }));
    return true;
  }

  walk.classList.add("is-interactive");
  const openedDirectly = hashScene();
  if (!openedDirectly) display(0, false);
  window.addEventListener("hashchange", hashScene);

  links.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      display(index);
      align();
    });
  });
  back.addEventListener("click", () => {
    if (turn(-1) && back.disabled) links[current].focus({ preventScroll: true });
  });
  next.addEventListener("click", () => {
    if (turn(1) && next.disabled) links[current].focus({ preventScroll: true });
  });

  function waitForWheelIdle() {
    window.clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(() => {
      wheelDelta = 0;
      wheelConsumed = false;
    }, 190);
  }

  walk.addEventListener("wheel", (event) => {
    if (event.ctrlKey) return;
    if (wheelConsumed) {
      event.preventDefault();
      waitForWheelIdle();
      return;
    }
    if (!event.cancelable || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

    const direction = Math.sign(event.deltaY);
    if (!readyForGesture() || !canTurn(direction)) {
      wheelDelta = 0;
      return;
    }

    event.preventDefault();
    waitForWheelIdle();
    const scale = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? window.innerHeight : 1;
    const delta = event.deltaY * scale;
    wheelDelta = Math.sign(wheelDelta) === direction ? wheelDelta + delta : delta;
    if (Math.abs(wheelDelta) < 24) return;

    wheelConsumed = turn(direction);
  }, { passive: false });

  walk.addEventListener("touchstart", (event) => {
    if (event.touches.length !== 1 || !readyForGesture()) {
      touch = null;
      return;
    }
    const point = event.touches[0];
    touch = { x: point.clientX, y: point.clientY, direction: 0, distance: 0 };
  }, { passive: true });

  walk.addEventListener("touchmove", (event) => {
    if (!touch || event.touches.length !== 1 || !event.cancelable) return;
    const point = event.touches[0];
    const dx = point.clientX - touch.x;
    const dy = touch.y - point.clientY;

    if (!touch.direction) {
      if (Math.abs(dx) >= 8 && Math.abs(dx) > Math.abs(dy)) {
        touch = null;
        return;
      }
      if (Math.abs(dy) < 7) return;
      const direction = Math.sign(dy);
      if (!canTurn(direction)) {
        touch = null;
        return;
      }
      touch.direction = direction;
    }

    event.preventDefault();
    touch.distance = dy;
  }, { passive: false });

  walk.addEventListener("touchend", () => {
    if (touch && touch.distance * touch.direction >= 28) turn(touch.direction);
    touch = null;
  }, { passive: true });
  walk.addEventListener("touchcancel", () => { touch = null; }, { passive: true });

  walk.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
      case "PageDown":
        if (turn(1)) event.preventDefault();
        break;
      case "ArrowUp":
      case "ArrowLeft":
      case "PageUp":
        if (turn(-1)) event.preventDefault();
        break;
      default:
        break;
    }
  });
}

function bindPlot(plot) {
  const tabs = [...plot.querySelectorAll("[data-layer]")];
  const notes = [...plot.querySelectorAll("[data-note]")];
  plot.classList.add("is-interactive");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const active = tab.dataset.layer;
      plot.dataset.layer = active;
      tabs.forEach((item) => item.setAttribute("aria-pressed", String(item === tab)));
      notes.forEach((note) => { note.hidden = note.dataset.note !== active; });
    });
  });
}

bindWalk(document.querySelector("[data-walk]"));
bindPlot(document.querySelector("[data-plot]"));
