import { copyFromField } from "../shared.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

/* ============ SILKY INERTIAL SMOOTH SCROLL (DESKTOP) ============ */
function initSmoothScroll() {
  let targetY = window.scrollY;
  let currentY = window.scrollY;
  let rafId = 0;
  let active = false;

  function maxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function step() {
    const diff = targetY - currentY;
    if (Math.abs(diff) < 0.45) {
      currentY = targetY;
      window.scrollTo(0, currentY);
      rafId = 0;
      active = false;
      return;
    }
    currentY += diff * 0.115;
    window.scrollTo(0, currentY);
    rafId = requestAnimationFrame(step);
  }

  function scrollToTarget(y, instant = false) {
    const clamped = Math.max(0, Math.min(maxScroll(), y));
    if (reducedMotion.matches || !finePointer.matches || instant) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      active = false;
      targetY = clamped;
      currentY = clamped;
      window.scrollTo({ top: clamped, behavior: instant || reducedMotion.matches ? "auto" : "smooth" });
      return;
    }
    if (!active) currentY = window.scrollY;
    targetY = clamped;
    active = true;
    if (!rafId) rafId = requestAnimationFrame(step);
  }

  window.kiriwScrollTo = scrollToTarget;

  window.addEventListener("wheel", (event) => {
    if (reducedMotion.matches || !finePointer.matches) return;
    if (event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (document.body.classList.contains("drawer-open")) return;
    const tag = event.target?.closest?.("textarea, select, [data-native-scroll]");
    if (tag && tag.scrollHeight > tag.clientHeight) return;

    event.preventDefault();
    const scale = event.deltaMode === 1 ? 26 : event.deltaMode === 2 ? window.innerHeight : 1;
    const delta = event.deltaY * scale * 0.92;
    if (!active) {
      currentY = window.scrollY;
      targetY = currentY;
    }
    targetY = Math.max(0, Math.min(maxScroll(), targetY + delta));
    active = true;
    if (!rafId) rafId = requestAnimationFrame(step);
  }, { passive: false });

  window.addEventListener("scroll", () => {
    if (!active) {
      currentY = window.scrollY;
      targetY = currentY;
    }
  }, { passive: true });

  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      active = false;
    }
  });

  // Smooth in-page hash anchors
  document.addEventListener("click", (event) => {
    const link = event.target?.closest?.('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    const dest = document.querySelector(hash);
    if (!dest) return;
    event.preventDefault();
    const offset = hash === "#main" ? 0 : 72;
    const top = dest.getBoundingClientRect().top + window.scrollY - offset;
    scrollToTarget(top);
    history.pushState(null, "", hash);
  });
}

/* ============ CHROME: MASTHEAD, PROGRESS RAIL, MOBILE DRAWER ============ */
function initChrome() {
  const mast = document.querySelector(".mast");
  const rail = document.createElement("div");
  rail.className = "scroll-rail";
  rail.setAttribute("aria-hidden", "true");
  rail.innerHTML = "<i></i>";
  document.body.appendChild(rail);
  const bar = rail.firstElementChild;

  const burger = document.querySelector(".mast-burger");
  const drawer = document.querySelector(".drawer");

  function setDrawer(open) {
    if (!burger || !drawer) return;
    burger.setAttribute("aria-expanded", String(open));
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("drawer-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (burger && drawer) {
    burger.addEventListener("click", () => {
      const open = burger.getAttribute("aria-expanded") !== "true";
      setDrawer(open);
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setDrawer(false));
    });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawer(false);
        burger.focus();
      }
    });
  }

  let tick = false;
  function update() {
    tick = false;
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, y / max));
    bar.style.transform = `scaleX(${ratio})`;
    if (mast && !mast.classList.contains("is-solid")) {
      mast.classList.toggle("is-scrolled", y > 48);
    }
  }
  function onScroll() {
    if (!tick) {
      tick = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
}

/* ============ CUSTOM ARCHITECTURAL CURSOR & MAGNETIC PULL ============ */
function initCursor() {
  if (!finePointer.matches || reducedMotion.matches) return;

  const cursor = document.createElement("div");
  cursor.className = "k-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = '<div class="k-cursor-ring"><span class="k-cursor-label"></span></div>';
  document.body.appendChild(cursor);
  const labelEl = cursor.querySelector(".k-cursor-label");

  let mx = -100, my = -100;
  let cx = -100, cy = -100;
  let visible = false;

  function animate() {
    cx += (mx - cx) * 0.16;
    cy += (my - cy) * 0.16;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  function syncCursorState(target) {
    if (!target) {
      cursor.classList.remove("is-labeled", "is-hover");
      return;
    }
    const pinButton = target.closest?.(".maquette-pin, .hotspot, button, a");
    const labeled = target.closest?.("[data-cursor]");
    const interactive = target.closest?.("a, button, input, select, textarea, summary, label");
    const lightSurface = target.closest?.(".selected, .manifesto, .drawing-desk, .case-intro, .garden-project, .detail-block, .all-projects, .project-index-notes, .process, .process-lead, .approach-cta, .brief-page, .design-notes, .colophon-note");

    cursor.classList.toggle("is-light-surface", Boolean(lightSurface));
    const useLabel = labeled && (!pinButton || pinButton === labeled);
    if (useLabel) {
      labelEl.textContent = labeled.dataset.cursor;
      cursor.classList.add("is-labeled");
      cursor.classList.remove("is-hover");
    } else {
      cursor.classList.remove("is-labeled");
      cursor.classList.toggle("is-hover", Boolean(interactive));
    }
  }

  document.addEventListener("mousemove", (event) => {
    mx = event.clientX;
    my = event.clientY;
    if (!visible) {
      cx = mx;
      cy = my;
      visible = true;
      cursor.classList.add("is-visible");
    }
    syncCursorState(event.target);
  }, { passive: true });

  window.addEventListener("scroll", () => {
    if (!visible) return;
    syncCursorState(document.elementFromPoint(mx, my));
  }, { passive: true });

  document.addEventListener("mouseleave", () => {
    visible = false;
    cursor.classList.remove("is-visible");
  });

  // Subtle magnetic pull
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("mousemove", (event) => {
      const rect = el.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      el.style.transform = `translate3d(${(dx * 6).toFixed(2)}px, ${(dy * 5).toFixed(2)}px, 0)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });
}

/* ============ SMOOTH PAGE TRANSITION VEIL ============ */
function initPageTransitions() {
  if (reducedMotion.matches) return;
  const veil = document.createElement("div");
  veil.className = "page-veil";
  veil.setAttribute("aria-hidden", "true");
  document.body.appendChild(veil);

  window.addEventListener("pageshow", () => {
    veil.classList.remove("is-active");
  });

  document.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    const link = event.target?.closest?.("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    if (link.target === "_blank") return;
    let url;
    try {
      url = new URL(link.href, location.href);
    } catch {
      return;
    }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;

    event.preventDefault();
    veil.classList.add("is-active");
    window.setTimeout(() => {
      location.href = url.href;
    }, 280);
  });
}

/* ============ REVEALS & CONTINUOUS PARALLAX ============ */
function initScrollMotion() {
  const entries = [...document.querySelectorAll("[data-enter]")];
  const curtains = [...document.querySelectorAll("[data-curtain]")];

  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((items) => {
      items.forEach((item) => {
        if (!item.isIntersecting) return;
        item.target.classList.add("is-entered");
        observer.unobserve(item.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -32px 0px" });

    entries.forEach((el) => {
      el.classList.add("will-enter");
      observer.observe(el);
    });
    curtains.forEach((el) => {
      el.classList.add("curtain-reveal");
      observer.observe(el);
    });
  }

  const hero = document.querySelector(".hero, .cinema-hero");
  const parallaxFrames = [...document.querySelectorAll("[data-parallax-img]")];
  if (!hero && !parallaxFrames.length) return;

  let queued = false;
  function paint() {
    queued = false;
    if (reducedMotion.matches) return;
    const vh = window.innerHeight || 1;

    if (hero) {
      const box = hero.getBoundingClientRect();
      if (box.bottom > 0 && box.top < vh) {
        const travel = Math.min(1, Math.max(0, -box.top / box.height));
        hero.style.setProperty("--hero-pan", `${(travel * box.height * 0.14).toFixed(1)}px`);
        hero.style.setProperty("--hero-scale", String((1.03 + 0.065 * travel).toFixed(4)));
      }
    }

    parallaxFrames.forEach((frame) => {
      const rect = frame.getBoundingClientRect();
      if (rect.bottom < -40 || rect.top > vh + 40) return;
      const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh + rect.height);
      const shift = Math.max(-26, Math.min(26, progress * -42));
      frame.style.setProperty("--parallax-y", `${shift.toFixed(1)}px`);
    });
  }

  function schedule() {
    if (queued || reducedMotion.matches) return;
    queued = true;
    requestAnimationFrame(paint);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      hero?.style.removeProperty("--hero-pan");
      hero?.style.removeProperty("--hero-scale");
      parallaxFrames.forEach((f) => f.style.removeProperty("--parallax-y"));
    } else {
      paint();
    }
  });
  paint();
}

/* ============ 3-SEASON INTERACTIVE CURTAIN ============ */
function bindSeasons() {
  const garden = document.querySelector("#garden-scene");
  if (!garden) return;
  const section = garden.closest(".studio-seasons");
  const range = document.querySelector("#garden-range");
  const seasonButtons = [...document.querySelectorAll(".season-switch button")];
  const seasonLabel = garden.querySelector(".season-label-right");
  const seasonNote = document.querySelector("#season-note");
  const seasons = {
    autumn: {
      title: "Осень",
      lower: "осень",
      boundary: "Положение границы между летом и осенью",
      note: "Осенью зелень уходит в медь, золото и туман. Камень дорожки и павильон остаются неизменным каркасом.",
    },
    winter: {
      title: "Зима",
      lower: "зима",
      boundary: "Положение границы между летом и зимой",
      note: "Зимой сад читается графикой: белые стволы берёз, сухие злаки под инеем и тёплый свет павильона.",
    },
  };

  function updateRange() {
    const summer = Number(range.value);
    const comparison = seasons[garden.dataset.season];
    garden.style.setProperty("--cut", `${summer}%`);
    if (summer <= 2 || summer >= 98) {
      garden.dataset.end = summer <= 2 ? "start" : "end";
    } else {
      delete garden.dataset.end;
    }
    range.setAttribute("aria-valuetext", `Лето ${summer}%, ${comparison.lower} ${100 - summer}%`);
  }

  const autumnImage = garden.querySelector("img.autumn");
  function preloadAutumn() {
    if (autumnImage && !autumnImage.hasAttribute("src") && autumnImage.dataset.src) {
      autumnImage.src = autumnImage.dataset.src;
    }
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      preloadAutumn();
      observer.disconnect();
    }, { rootMargin: "320px" });
    observer.observe(garden);
  } else {
    preloadAutumn();
  }

  let requestedSeason = garden.dataset.season;
  async function switchSeason(season) {
    requestedSeason = season;
    if (season === "autumn" && autumnImage) {
      preloadAutumn();
      try {
        await autumnImage.decode();
      } catch {
        if (requestedSeason === season && seasonNote) {
          seasonNote.textContent = "Осенний кадр пока недоступен. Попробуйте ещё раз.";
        }
        return;
      }
    }
    if (requestedSeason !== season) return;

    garden.dataset.season = season;
    if (section) section.dataset.ambient = season;
    const comparison = seasons[season];
    seasonLabel.textContent = comparison.title;
    if (seasonNote) seasonNote.textContent = comparison.note;
    range.setAttribute("aria-label", comparison.boundary);
    seasonButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.season === season));
    });
    updateRange();
  }

  seasonButtons.forEach((button) => {
    button.addEventListener("click", () => void switchSeason(button.dataset.season));
  });
  range.addEventListener("input", updateRange);
  range.addEventListener("pointerdown", () => {
    window.getSelection?.()?.removeAllRanges?.();
    garden.classList.add("is-dragging");
    document.body.classList.add("is-scrubbing");
  });
  const endDrag = () => {
    garden.classList.remove("is-dragging");
    document.body.classList.remove("is-scrubbing");
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  if (section) section.dataset.ambient = garden.dataset.season;
  updateRange();
}

/* ============ GARDEN TOUR HOTSPOTS ============ */
function bindTour() {
  const points = {
    pavilion: {
      title: "Комната под открытым небом",
      copy: "Павильон стоит в естественном просвете между деревьями. Под тёмной кровлей можно оставаться в саду даже в дождь, а из кресла открывается вся перспектива дорожки.",
    },
    path: {
      title: "Дорожка замедляет шаг",
      copy: "Крупные каменные плиты ведут от террасы к павильону. После плавного поворота открывается новый ракурс — сад невозможно прочитать за секунду, в нём хочется идти медленнее.",
    },
    plants: {
      title: "Посадки продолжают лес",
      copy: "Папоротники и злаки растут под берёзами свободными куртинами. У дорожки посадки ниже, чтобы не перекрывать обзор с террасы, а в глубине они смыкаются с опушкой.",
    },
  };
  const pointButtons = [...document.querySelectorAll("[data-point]")];
  const pointTitle = document.querySelector("#point-title");
  const pointCopy = document.querySelector("#point-copy");
  const detailBox = pointTitle?.parentElement;

  pointButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const point = button.dataset.point;
      pointButtons.forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.point === point)));
      if (detailBox) {
        detailBox.classList.remove("is-switching");
        void detailBox.offsetWidth;
        detailBox.classList.add("is-switching");
      }
      pointTitle.textContent = points[point].title;
      pointCopy.textContent = points[point].copy;
    });
  });
}

/* ============ SLOPE & COURT INTERACTIVE PICKERS ============ */
function bindPicker(picker) {
  const buttons = [...picker.querySelectorAll("[data-pick]")];
  const panels = [...picker.querySelectorAll("[data-pane]")];
  if (!picker.dataset.active && buttons[0]) {
    picker.dataset.active = buttons[0].dataset.pick;
  }
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.pick;
      picker.dataset.active = value;
      panels.forEach((panel) => { panel.hidden = panel.dataset.pane !== value; });
      buttons.forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.pick === value)));
    });
  });
}

/* ============ LIVE INTERACTIVE BRIEF BUILDER ============ */
function bindBrief(form) {
  const contextByProject = { forest: "Лесной край", slope: "Тёплый склон", court: "Тихий двор" };
  const slug = new URLSearchParams(location.search).get("project");
  const reference = Object.hasOwn(contextByProject, slug) ? contextByProject[slug] : "";
  const context = document.querySelector("#brief-context");
  const result = document.querySelector("#brief-result");
  const draft = document.querySelector("#brief-text");
  const status = document.querySelector("#brief-status");
  const note = document.querySelector("#brief-note");
  const tgLink = document.querySelector("#brief-tg");

  if (reference && context) {
    context.hidden = false;
    context.textContent = `Как ориентир выбран проект «${reference}».`;
  }

  function composeText() {
    const values = new FormData(form);
    const description = note.value.trim();
    return [
      "Добрый день! Хочу обсудить ландшафтный проект.",
      `Задача — ${values.get("task").toLowerCase()}.`,
      `Площадь — ${values.get("area").toLowerCase()}.`,
      `Сроки — ${values.get("date").toLowerCase()}.`,
      description && `Подробнее об участке — ${description}`,
      reference && `По настроению близок проект «${reference}».`,
    ].filter(Boolean).join("\n");
  }

  function syncDraft(reveal = false) {
    const text = composeText();
    draft.value = text;
    if (tgLink) {
      tgLink.href = `https://t.me/KiriwPerih?text=${encodeURIComponent(text)}`;
    }
    if (reveal) {
      result.hidden = false;
      status.textContent = "Черновик обновлён — можно скопировать или открыть сразу в Telegram.";
    }
  }

  form.addEventListener("input", () => {
    if (!result.hidden) syncDraft(false);
  });
  form.addEventListener("change", () => {
    if (!result.hidden) syncDraft(false);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    syncDraft(true);
    draft.focus({ preventScroll: true });
    result.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  document.querySelector("#brief-copy")?.addEventListener("click", () => {
    void copyFromField(draft, status, "Бриф скопирован в буфер обмена.");
  });
}

/* ============ BOOTSTRAP ============ */
initSmoothScroll();
initChrome();
initCursor();
initPageTransitions();
initScrollMotion();

if (document.querySelector("#garden-scene")) bindSeasons();
if (document.querySelector("[data-point]")) bindTour();
document.querySelectorAll("[data-picker]").forEach(bindPicker);
const briefForm = document.querySelector("#brief-form");
if (briefForm) bindBrief(briefForm);

if (document.querySelector(".cinema-hero")) {
  const oldSections = { "#project": "projects/forest/#project", "#seasons": "projects/forest/#seasons", "#brief": "brief/" };
  function followOldSection() {
    if (Object.hasOwn(oldSections, location.hash)) location.replace(oldSections[location.hash]);
  }
  window.addEventListener("hashchange", followOldSection);
  followOldSection();
}
