const garden = document.querySelector(".garden-frame");
const gardenTabs = [...document.querySelectorAll(".season-tabs button")];
const gardenImages = [...garden.querySelectorAll("img")];
const seasonNote = document.querySelector("#season-note");
const seasonNotes = {
  summer: "Злаки и папоротники обрамляют дорожку к павильону.",
  autumn: "Посадки уходят в медь и охру. Рисунок дорожки остаётся прежним.",
  winter: "На снегу заметнее силуэты берёз, злаков и тёмного павильона.",
};

function loadGardenImage(image) {
  if (!image.hasAttribute("src")) image.src = image.dataset.src;
  return image.decode();
}

let requestedSeason = garden.dataset.season;
async function showSeason(tab) {
  const season = tab.dataset.tab;
  requestedSeason = season;
  const image = gardenImages.find((item) => item.dataset.image === season);

  try {
    await loadGardenImage(image);
  } catch {
    if (requestedSeason === season) seasonNote.textContent = "Кадр пока недоступен. Попробуйте ещё раз.";
    return;
  }
  if (requestedSeason !== season) return;

  garden.dataset.season = season;
  garden.setAttribute("aria-labelledby", tab.id);
  gardenTabs.forEach((item) => {
    item.setAttribute("aria-selected", String(item === tab));
    item.tabIndex = item === tab ? 0 : -1;
  });
  gardenImages.forEach((item) => item.setAttribute("aria-hidden", String(item !== image)));
  seasonNote.textContent = seasonNotes[season];
}

gardenTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => void showSeason(tab));
  tab.addEventListener("keydown", (event) => {
    const next = {
      ArrowLeft: (index + gardenTabs.length - 1) % gardenTabs.length,
      ArrowRight: (index + 1) % gardenTabs.length,
      Home: 0,
      End: gardenTabs.length - 1,
    }[event.key];

    if (next === undefined) return;
    event.preventDefault();
    gardenTabs[next].focus();
    void showSeason(gardenTabs[next]);
  });
});

function preloadSeasons() {
  gardenImages.slice(1).forEach((image) => void loadGardenImage(image).catch(() => {}));
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    preloadSeasons();
    observer.disconnect();
  }, { rootMargin: "350px" });
  observer.observe(garden);
} else {
  preloadSeasons();
}

const hero = document.querySelector(".hero");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let heroFrame = 0;
window.addEventListener("scroll", () => {
  if (heroFrame || reducedMotion.matches || window.scrollY > hero.offsetHeight) return;
  heroFrame = requestAnimationFrame(() => {
    hero.style.setProperty("--hero-pan", Math.min(64, window.scrollY * 0.1) + "px");
    heroFrame = 0;
  });
}, { passive: true });

const plants = [
  { name: "Гортензия ‘Phantom’", label: "Гортензия Фантом", size: "С5 · 40–60 см", stock: [8, 24], sample: 12 },
  { name: "Сосна ‘Mops’", label: "Сосна Мопс", size: "C10 · 30–40 см", stock: [14, 18], sample: 6 },
  { name: "Вейник ‘Karl Foerster’", label: "Вейник Карл Форстер", size: "C3 · 30–50 см", stock: [28, 40], sample: 18 },
];

const delivery = document.querySelector("#delivery");
const stockList = document.querySelector("#stock-list");
const requestTotal = document.querySelector("#request-total");
const draftButton = document.querySelector("#draft-button");
const draftDialog = document.querySelector("#draft-dialog");
const draftText = document.querySelector("#draft-text");
const draftFeedback = document.querySelector("#draft-feedback");
const selected = plants.map(() => 0);
const formatNumber = new Intl.NumberFormat("ru-RU");

const rows = plants.map((plant, index) => {
  const row = document.createElement("div");
  row.className = "stock-row";
  row.innerHTML = `
    <div>
      <p class="stock-name">${plant.name}</p>
      <p class="stock-size">${plant.size} · <span class="stock-stock"></span></p>
    </div>
    <div class="quantity" role="group" aria-label="${plant.label}">
      <button type="button" aria-label="Убрать одну позицию: ${plant.label}">−</button>
      <output aria-label="Количество: ${plant.label}" aria-live="off">0</output>
      <button type="button" aria-label="Добавить одну позицию: ${plant.label}">+</button>
    </div>`;

  const [minus, plus] = row.querySelectorAll("button");
  const count = row.querySelector("output");
  const stock = row.querySelector(".stock-stock");

  minus.addEventListener("click", () => {
    selected[index] -= 1;
    updateCatalog();
  });
  plus.addEventListener("click", () => {
    selected[index] += 1;
    updateCatalog();
  });

  stockList.append(row);
  return { minus, plus, count, stock };
});

function updateCatalog() {
  let total = 0;
  let shortfall = 0;
  plants.forEach((plant, index) => {
    const quantity = selected[index];
    const available = plant.stock[delivery.value];
    const missing = Math.max(0, quantity - available);
    const { minus, plus, count, stock } = rows[index];

    total += quantity;
    shortfall += missing;
    stock.dataset.short = String(missing > 0);
    stock.textContent = missing ? `${available} в наличии · ${missing} уточнить` : `${available} в наличии`;
    minus.disabled = quantity === 0;
    plus.disabled = quantity === 99;
    count.value = String(quantity);
  });

  draftButton.disabled = total === 0;
  requestTotal.textContent = total ? `Выбрано ${formatNumber.format(total)} шт.` : "Выберите количество";
  if (shortfall) requestTotal.textContent += ` · ${formatNumber.format(shortfall)} уточнить`;
}

delivery.addEventListener("change", updateCatalog);
document.querySelector("#sample-button").addEventListener("click", () => {
  plants.forEach((plant, index) => { selected[index] = plant.sample; });
  updateCatalog();
});

draftButton.addEventListener("click", () => {
  const lines = plants.flatMap((plant, index) => {
    const quantity = selected[index];
    if (!quantity) return [];
    const available = plant.stock[delivery.value];
    const missing = Math.max(0, quantity - available);
    const short = missing ? ` (в наличии ${available}, уточнить ${missing})` : "";
    return [`• ${plant.name}, ${plant.size} — ${quantity} шт.${short}`];
  });
  const date = delivery.selectedOptions[0].textContent;
  draftText.value = [
    "Добрый день! Уточните, пожалуйста, наличие и условия отгрузки.",
    `Дата поставки — ${date}.`,
    "",
    ...lines,
  ].join("\n");
  draftFeedback.textContent = "";
  draftDialog.showModal();
});

const shareDialog = document.querySelector("#share-dialog");
const shareFeedback = document.querySelector("#share-feedback");
document.querySelector("#share-button").addEventListener("click", () => {
  shareFeedback.textContent = "";
  shareDialog.showModal();
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
});

async function copyText(value) {
  if (!navigator.clipboard) throw new Error("Clipboard unavailable");
  await navigator.clipboard.writeText(value);
}

document.querySelector("#copy-draft").addEventListener("click", async () => {
  try {
    await copyText(draftText.value);
    draftFeedback.textContent = "Запрос скопирован.";
  } catch {
    draftText.focus();
    draftText.select();
    draftFeedback.textContent = "Текст выделен. Скопируйте его из поля.";
  }
});

document.querySelector("#copy-link").addEventListener("click", async () => {
  const url = document.querySelector('link[rel="canonical"]').href;
  try {
    await copyText(url);
    shareFeedback.textContent = "Ссылка скопирована.";
  } catch {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = url;
    shareFeedback.replaceChildren(link);
  }
});

updateCatalog();
