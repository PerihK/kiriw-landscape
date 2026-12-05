import { copyFromField } from "../shared.js";

function bindSeasons() {
  const garden = document.querySelector("#garden-scene");
  const range = document.querySelector("#garden-range");
  const seasonButtons = [...document.querySelectorAll(".season-switch button")];
  const seasonLabel = garden.querySelector(".season-label-right");
  const seasonNote = document.querySelector("#season-note");
  const seasons = {
    autumn: {
      title: "Осень",
      lower: "осень",
      boundary: "Положение границы между летом и осенью",
      note: "Осенью цвет уходит в медь и охру. Рисунок дорожки остаётся прежним.",
    },
    winter: {
      title: "Зима",
      lower: "зима",
      boundary: "Положение границы между летом и зимой",
      note: "Зимой видно, как берёзы, злаки и тёмный павильон держат композицию сада.",
    },
  };

  function updateRange() {
    const summer = Number(range.value);
    const comparison = seasons[garden.dataset.season];
    garden.style.setProperty("--cut", `${summer}%`);
    if (summer === 0 || summer === 100) {
      garden.dataset.end = summer === 0 ? "start" : "end";
    } else {
      delete garden.dataset.end;
    }
    range.setAttribute("aria-valuetext", `Лето ${summer}%, ${comparison.lower} ${100 - summer}%`);
  }

  const autumnImage = garden.querySelector("img.autumn");
  function preloadAutumn() {
    if (!autumnImage.hasAttribute("src")) autumnImage.src = autumnImage.dataset.src;
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      preloadAutumn();
      observer.disconnect();
    }, { rootMargin: "240px" });
    observer.observe(garden);
  } else {
    preloadAutumn();
  }

  let requestedSeason = garden.dataset.season;
  async function switchSeason(season) {
    requestedSeason = season;
    if (season === "autumn") {
      preloadAutumn();
      try {
        await autumnImage.decode();
      } catch {
        if (requestedSeason === season) seasonNote.textContent = "Осенний кадр пока недоступен. Попробуйте ещё раз.";
        return;
      }
    }
    if (requestedSeason !== season) return;

    garden.dataset.season = season;
    const comparison = seasons[season];
    seasonLabel.textContent = comparison.title;
    seasonNote.textContent = comparison.note;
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
  updateRange();
}

function bindTour() {
  const points = {
    pavilion: {
      title: "Комната под открытым небом",
      copy: "Павильон стоит рядом с деревьями. Под крышей можно оставаться в саду даже в дождь, а из кресла видна вся дорожка.",
    },
    path: {
      title: "Дорожка замедляет шаг",
      copy: "Камень ведёт от террасы к павильону. После поворота открывается новый вид, поэтому весь сад нельзя прочитать одним взглядом.",
    },
    plants: {
      title: "Посадки продолжают лес",
      copy: "Папоротники и злаки растут под берёзами свободными группами. У дорожки посадки ниже, чтобы они не закрывали вид с террасы.",
    },
  };
  const pointButtons = [...document.querySelectorAll("[data-point]")];
  const pointTitle = document.querySelector("#point-title");
  const pointCopy = document.querySelector("#point-copy");
  pointButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const point = button.dataset.point;
      pointButtons.forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.point === point)));
      pointTitle.textContent = points[point].title;
      pointCopy.textContent = points[point].copy;
    });
  });
}

function bindPicker(picker) {
  const buttons = [...picker.querySelectorAll("[data-pick]")];
  const panels = [...picker.querySelectorAll("[data-pane]")];
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.pick;
      picker.dataset.active = value;
      panels.forEach((panel) => { panel.hidden = panel.dataset.pane !== value; });
      buttons.forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.pick === value)));
    });
  });
}

function bindBrief(form) {
  const contextByProject = { forest: "Лесной край", slope: "Тёплый склон", court: "Тихий двор" };
  const slug = new URLSearchParams(location.search).get("project");
  const reference = Object.hasOwn(contextByProject, slug) ? contextByProject[slug] : "";
  const context = document.querySelector("#brief-context");
  const result = document.querySelector("#brief-result");
  const draft = document.querySelector("#brief-text");
  const status = document.querySelector("#brief-status");
  const note = document.querySelector("#brief-note");

  if (reference) {
    context.hidden = false;
    context.textContent = `Как ориентир выбран проект «${reference}».`;
  }

  let previous = "";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = new FormData(form);
    const description = note.value.trim();
    const next = [
      "Добрый день! Хочу обсудить ландшафтный проект.",
      `Задача — ${values.get("task").toLowerCase()}.`,
      `Площадь — ${values.get("area").toLowerCase()}.`,
      `Сроки — ${values.get("date").toLowerCase()}.`,
      description && `Подробнее об участке — ${description}`,
      reference && `По настроению или задаче близок проект «${reference}».`,
    ].filter(Boolean).join("\n");
    if (previous !== next) draft.value = next;
    previous = next;
    status.textContent = "";
    result.hidden = false;
    draft.focus({ preventScroll: true });
    result.scrollIntoView({ block: "nearest" });
  });

  document.querySelector("#brief-copy").addEventListener("click", () => {
    void copyFromField(draft, status, "Бриф скопирован.");
  });
}

function useScrollMotion() {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const entries = [...document.querySelectorAll("[data-enter]")];
  const hero = document.querySelector(".hero");
  const sequence = document.querySelector("[data-sequence]");
  const steps = sequence ? [...sequence.querySelectorAll(".sequence-step")] : [];
  const scenes = sequence ? [...sequence.querySelectorAll(".sequence-media img")] : [];
  const media = sequence?.querySelector(".sequence-media");
  const sceneLinks = sequence ? [...sequence.querySelectorAll(".scene-nav a")] : [];

  if (!motion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((items) => {
      items.forEach((item) => {
        if (!item.isIntersecting) return;
        item.target.classList.add("is-entered");
        observer.unobserve(item.target);
      });
    }, { threshold: .12 });
    entries.forEach((entry) => {
      entry.classList.add("will-enter");
      observer.observe(entry);
    });
  }

  if (!hero && !sequence) return;
  let queued = false;
  let current = -1;
  function paint() {
    queued = false;
    if (motion.matches) return;
    if (hero) {
      const box = hero.getBoundingClientRect();
      if (box.bottom > 0) {
        const travel = Math.min(1, Math.max(0, -box.top / box.height));
        hero.style.setProperty("--hero-pan", `${travel * box.height * .11}px`);
        hero.style.setProperty("--hero-scale", String(1 + .055 * travel));
      }
    }

    if (!sequence) return;
    const frame = steps[0].clientHeight;
    if (!frame) return;
    const offset = -sequence.getBoundingClientRect().top;
    const index = Math.max(0, Math.min(steps.length - 1, Math.floor((offset + frame * .36) / frame)));
    if (current !== index) {
      current = index;
      sequence.dataset.scene = String(index);
      scenes.forEach((scene, i) => scene.classList.toggle("is-scene", i === index));
      sceneLinks.forEach((link, i) => {
        if (i === index) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }
    const progress = Math.max(0, Math.min(1, (offset - index * frame) / frame));
    media.style.setProperty("--scene-scale", String(1.02 + .065 * progress));
  }

  function schedule() {
    if (queued || motion.matches) return;
    queued = true;
    requestAnimationFrame(paint);
  }
  function toggle() {
    sequence?.classList.toggle("has-motion", !motion.matches);
    if (motion.matches) {
      hero?.style.removeProperty("--hero-pan");
      hero?.style.removeProperty("--hero-scale");
    } else {
      paint();
    }
  }

  motion.addEventListener("change", toggle);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  toggle();
}

if (document.querySelector("#garden-scene")) bindSeasons();
if (document.querySelector("[data-point]")) bindTour();
document.querySelectorAll("[data-picker]").forEach(bindPicker);
const form = document.querySelector("#brief-form");
if (form) bindBrief(form);

if (document.querySelector(".main-hero")) {
  const oldSections = { "#project": "projects/forest/#project", "#seasons": "projects/forest/#seasons", "#brief": "brief/" };
  function followOldSection() {
    if (Object.hasOwn(oldSections, location.hash)) location.replace(oldSections[location.hash]);
  }
  window.addEventListener("hashchange", followOldSection);
  followOldSection();
}

useScrollMotion();
