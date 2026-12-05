import { animateScroll, copyFromField } from "../shared.js";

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

const form = document.querySelector("#brief-form");
const briefResult = document.querySelector("#brief-result");
const briefText = document.querySelector("#brief-text");
const briefStatus = document.querySelector("#brief-status");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(form);
  const note = document.querySelector("#brief-note").value.trim();
  briefText.value = [
    "Добрый день! Хочу обсудить ландшафтный проект.",
    `Задача — ${values.get("task").toLowerCase()}.`,
    `Площадь — ${values.get("area").toLowerCase()}.`,
    note && `Что важно сохранить — ${note}.`,
  ].filter(Boolean).join("\n");
  briefStatus.textContent = "";
  briefResult.hidden = false;
  briefText.focus({ preventScroll: true });
  briefResult.scrollIntoView({ block: "nearest" });
});
document.querySelector("#brief-copy").addEventListener("click", () => {
  void copyFromField(briefText, briefStatus, "Бриф скопирован.");
});

animateScroll();
