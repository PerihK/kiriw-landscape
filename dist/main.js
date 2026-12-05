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

const plants = [
  { name: "Гортензия ‘Phantom’", label: "гортензия Фантом", size: "C5 · 40–60 см", stock: [8, 24], sample: 12 },
  { name: "Сосна ‘Mops’", label: "сосна Мопс", size: "C10 · 30–40 см", stock: [14, 18], sample: 6 },
  { name: "Вейник ‘Karl Foerster’", label: "вейник Карл Форстер", size: "C3 · 30–50 см", stock: [28, 40], sample: 18 },
];

const deliveryOptions = [...document.querySelectorAll('input[name="delivery"]')];
const stockList = document.querySelector("#stock-list");
const requestTotal = document.querySelector("#request-total");
const availableBar = document.querySelector("#available-bar");
const sampleButton = document.querySelector("#sample-button");
const draftButton = document.querySelector("#draft-button");
const draft = document.querySelector("#draft");
const draftText = document.querySelector("#draft-text");
const draftFeedback = document.querySelector("#draft-feedback");
const selected = plants.map((plant) => plant.sample);
let generated = "";

function deliveryIndex() {
  return Number(deliveryOptions.find((option) => option.checked).value);
}

const rows = plants.map((plant, index) => {
  const row = document.createElement("div");
  row.className = "stock-row";
  row.innerHTML = `
    <div>
      <p class="stock-name">${plant.name}</p>
      <p class="stock-size">${plant.size} · <span class="stock-stock"></span></p>
    </div>
    <div class="quantity" role="group" aria-label="${plant.label}">
      <button class="remove" type="button" aria-label="Убрать 1 шт. · ${plant.label}"></button>
      <output aria-label="Количество · ${plant.label}" aria-live="off"></output>
      <button class="add" type="button" aria-label="Добавить 1 шт. · ${plant.label}"></button>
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

function createRequest() {
  const date = deliveryIndex();
  const lines = plants.flatMap((plant, index) => {
    const quantity = selected[index];
    if (!quantity) return [];
    const available = plant.stock[date];
    const missing = Math.max(0, quantity - available);
    const short = missing ? ` (в наличии ${available}, уточнить ${missing})` : "";
    return [`• ${plant.name}, ${plant.size} — ${quantity} шт.${short}`];
  });
  const dateLabel = deliveryOptions[date].nextElementSibling.textContent;

  return [
    "Добрый день! Уточните, пожалуйста, наличие и условия отгрузки.",
    `Дата отгрузки — ${dateLabel}.`,
    "",
    ...lines,
  ].join("\n");
}

function updateCatalog() {
  let total = 0;
  let shortfall = 0;
  const date = deliveryIndex();

  plants.forEach((plant, index) => {
    const quantity = selected[index];
    const available = plant.stock[date];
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

  const inStock = total - shortfall;
  requestTotal.textContent = total ? `В наличии ${inStock} из ${total} шт.` : "Укажите количество для запроса.";
  if (shortfall) requestTotal.textContent += ` Уточнить ${shortfall} шт.`;
  availableBar.style.width = `${total ? (100 * inStock / total) : 0}%`;
  draftButton.disabled = draft.hidden && total === 0;
  sampleButton.hidden = date === 0 && selected.every((quantity, index) => quantity === plants[index].sample);

  if (!draft.hidden) {
    const changed = generated !== createRequest();
    const needsRefresh = total > 0 && changed;
    draftFeedback.textContent = changed ? "Ведомость изменилась." : "";
    draftButton.textContent = needsRefresh ? "Обновить черновик" : "Свернуть черновик";
  }
}

deliveryOptions.forEach((option) => option.addEventListener("change", updateCatalog));
sampleButton.addEventListener("click", () => {
  plants.forEach((plant, index) => { selected[index] = plant.sample; });
  deliveryOptions[0].checked = true;
  updateCatalog();
  deliveryOptions[0].focus();
});

draftButton.addEventListener("click", () => {
  const next = createRequest();
  const hasItems = selected.some((quantity) => quantity > 0);
  const needsRefresh = hasItems && generated !== next;
  if (draft.hidden || needsRefresh) {
    if (generated !== next) {
      generated = next;
      draftText.value = next;
    }
    draft.hidden = false;
    draftButton.setAttribute("aria-expanded", "true");
    draftButton.textContent = "Свернуть черновик";
    draftFeedback.textContent = "";
    draftText.focus({ preventScroll: true });
    draft.scrollIntoView({ block: "nearest" });
    return;
  }
  draft.hidden = true;
  draftButton.setAttribute("aria-expanded", "false");
  draftButton.textContent = "Собрать запрос";
  draftButton.disabled = !hasItems;
});

const shareDialog = document.querySelector("#share-dialog");
const shareFeedback = document.querySelector("#share-feedback");
document.querySelector("#share-button").addEventListener("click", () => {
  shareFeedback.textContent = "";
  shareDialog.showModal();
});
shareDialog.querySelector("[data-close]").addEventListener("click", () => shareDialog.close());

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
