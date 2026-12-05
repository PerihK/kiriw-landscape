import { copyText } from "./shared.js";

const origin = new URL("https://perihk.github.io/kiriw-landscape/");
const dialog = document.querySelector("#qr-dialog");
const image = document.querySelector("#qr-image");
const title = document.querySelector("#qr-title");
const link = document.querySelector("#qr-link");

document.querySelectorAll("[data-demo]").forEach((demo) => {
  const { demo: slug, name } = demo.dataset;
  const url = new URL(`${slug}/`, origin);
  const status = demo.querySelector(".action-status");

  demo.querySelector("[data-copy]").addEventListener("click", async () => {
    try {
      await copyText(url.href);
      status.textContent = "Ссылка скопирована.";
    } catch {
      const fallback = document.createElement("a");
      fallback.href = url.href;
      fallback.textContent = url.href;
      status.replaceChildren(fallback);
    }
  });

  demo.querySelector("[data-qr]").addEventListener("click", () => {
    title.textContent = `QR сайта «${name}»`;
    image.alt = `QR сайта «${name}»`;
    image.src = `assets/qr-${slug}.png`;
    link.href = url.href;
    link.textContent = `Открыть «${name}»`;
    dialog.showModal();
  });
});
dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
