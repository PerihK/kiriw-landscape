import { animateScroll, copyFromField } from "../shared.js";

const plants = [
  { name: "Гортензия ‘Phantom’", label: "гортензия Фантом", size: "C5 · 40–60 см", stock: [8, 24], sample: 12 },
  { name: "Сосна ‘Mops’", label: "сосна Мопс", size: "C10 · 30–40 см", stock: [14, 18], sample: 6 },
  { name: "Вейник ‘Karl Foerster’", label: "вейник Карл Форстер", size: "C3 · 30–50 см", stock: [28, 40], sample: 18 },
];
const alternate = { label: "C7.5 · 50–70 см", stock: [6, 12] };

const deliveryOptions = [...document.querySelectorAll('input[name="delivery"]')];
const stockList = document.querySelector("#stock-list");
const requestTotal = document.querySelector("#request-total");
const availableBar = document.querySelector("#available-bar");
const sampleButton = document.querySelector("#sample-button");
const alternative = document.querySelector("#alternative");
const alternativeDetail = document.querySelector("#alternative-detail");
const alternativeButton = document.querySelector("#alternative-button");
const draftButton = document.querySelector("#draft-button");
const draft = document.querySelector("#draft");
const draftText = document.querySelector("#draft-text");
const draftFeedback = document.querySelector("#draft-feedback");

const selected = plants.map((plant) => plant.sample);
let useAlternative = false;
let generated = "";

function deliveryIndex() {
  return Number(deliveryOptions.find((option) => option.checked).value);
}

function availability() {
  const date = deliveryIndex();
  const proposal = Math.min(Math.max(0, selected[0] - plants[0].stock[date]), alternate.stock[date]);
  const entries = plants.map((plant, index) => {
    const quantity = selected[index];
    const stock = plant.stock[date];
    const regular = Math.min(quantity, stock);
    const replacement = useAlternative && index === 0 ? proposal : 0;
    return { plant, quantity, stock, regular, replacement, missing: quantity - regular - replacement };
  });
  return { date, proposal, entries };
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
  minus.addEventListener("click", () => { selected[index] -= 1; updateCatalog(); });
  plus.addEventListener("click", () => { selected[index] += 1; updateCatalog(); });
  stockList.append(row);
  return { minus, plus, count, stock };
});

function createRequest(result = availability()) {
  const { date, entries } = result;
  const lines = entries.flatMap(({ plant, quantity, regular, replacement, missing }) => {
    if (!quantity) return [];
    const detail = `• ${plant.name}, ${plant.size} — ${quantity - replacement} шт.`;
    const regularLine = missing ? `${detail} (в наличии ${regular}, уточнить ${missing})` : detail;
    return replacement
      ? [regularLine, `• ${plant.name}, ${alternate.label} — ${replacement} шт. Предложенная замена, прошу согласовать.`]
      : [regularLine];
  });
  return [
    "Добрый день! Уточните, пожалуйста, наличие и условия отгрузки.",
    `Дата отгрузки — ${deliveryOptions[date].nextElementSibling.textContent}.`,
    "",
    ...lines,
  ].join("\n");
}

function updateCatalog() {
  const result = availability();
  const { date, proposal, entries } = result;
  if (!proposal) useAlternative = false;

  entries.forEach(({ quantity, stock, replacement, missing }, index) => {
    const row = rows[index];
    row.stock.dataset.short = String(missing > 0);
    row.stock.textContent = [
      `${stock} в наличии`,
      replacement && `${replacement} в C7.5`,
      missing && `${missing} уточнить`,
    ].filter(Boolean).join(" · ");
    row.minus.disabled = quantity === 0;
    row.plus.disabled = quantity === 99;
    row.count.value = String(quantity);
  });

  alternative.hidden = !proposal;
  alternativeDetail.textContent = `Гортензия ‘Phantom’ · ${alternate.label} · ${proposal} шт. к замене.`;
  alternativeButton.textContent = useAlternative ? "Убрать замену" : `Добавить замену · ${proposal} шт.`;
  alternativeButton.setAttribute("aria-pressed", String(useAlternative));

  const total = entries.reduce((sum, item) => sum + item.quantity, 0);
  const missing = entries.reduce((sum, item) => sum + item.missing, 0);
  const replacements = entries[0].replacement;
  const covered = total - missing;
  const summary = total ? [`В наличии ${covered} из ${total} шт.`] : ["Укажите количество для запроса."];
  if (replacements) summary.push(`Из них с заменой — ${replacements} шт.`);
  if (missing) summary.push(`Уточнить ${missing} шт.`);
  requestTotal.textContent = summary.join(" ");
  availableBar.style.width = `${total ? (100 * covered / total) : 0}%`;
  draftButton.disabled = total === 0 && draft.hidden;
  sampleButton.hidden = date === 0 && !useAlternative && selected.every((quantity, index) => quantity === plants[index].sample);

  if (!draft.hidden) {
    const changed = generated !== createRequest(result);
    draftFeedback.textContent = changed ? "Ведомость изменилась." : "";
    draftButton.textContent = total > 0 && changed ? "Обновить черновик" : "Свернуть черновик";
  }
}

deliveryOptions.forEach((option) => option.addEventListener("change", updateCatalog));
alternativeButton.addEventListener("click", () => {
  useAlternative = !useAlternative;
  updateCatalog();
});
sampleButton.addEventListener("click", () => {
  plants.forEach((plant, index) => { selected[index] = plant.sample; });
  deliveryOptions[0].checked = true;
  useAlternative = false;
  updateCatalog();
  deliveryOptions[0].focus();
});

function closeDraft() {
  draft.hidden = true;
  draftButton.setAttribute("aria-expanded", "false");
  draftButton.textContent = "Собрать запрос";
  draftButton.disabled = selected.every((quantity) => quantity === 0);
}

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
  closeDraft();
});

document.querySelector("#close-draft").addEventListener("click", () => {
  closeDraft();
  (draftButton.disabled ? deliveryOptions[deliveryIndex()] : draftButton).focus();
});
document.querySelector("#copy-draft").addEventListener("click", () => {
  void copyFromField(draftText, draftFeedback, "Запрос скопирован.");
});

updateCatalog();
animateScroll();
