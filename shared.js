export async function copyText(value) {
  if (!navigator.clipboard) throw new Error("Clipboard unavailable");

  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Clipboard timed out")), 750);
  });
  try {
    await Promise.race([navigator.clipboard.writeText(value), deadline]);
  } finally {
    clearTimeout(timer);
  }
}

export async function copyFromField(field, status, message) {
  try {
    await copyText(field.value);
    status.textContent = message;
  } catch {
    field.focus();
    field.select();
    status.textContent = "Текст выделен. Скопируйте его из поля.";
  }
}

export function animateScroll() {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (preference.matches) return;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("arrived");
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll("[data-reveal]").forEach((item) => {
      item.classList.add("reveal-ready");
      observer.observe(item);
    });
  }
  const visual = document.querySelector("[data-parallax]");
  if (!visual) return;
  const hero = visual.parentElement;
  let frame = 0;
  function paint() {
    frame = 0;
    const distance = Math.min(95, Math.max(0, -hero.getBoundingClientRect().top * .16));
    visual.style.setProperty("--pan", preference.matches ? "0px" : `${distance}px`);
  }
  window.addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
  preference.addEventListener("change", paint);
  paint();
}
