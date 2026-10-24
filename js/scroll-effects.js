// Hiệu ứng khi cuộn:
// - [data-anim]: mỗi khối có kiểu xuất hiện riêng (rise, left, right, zoom, flip, unfold, pop).
//   Chạy lại mỗi lần khối đi vào màn hình, theo hướng cuộn (cuộn xuống: từ dưới lên; cuộn lên: từ trên xuống).
//   Khối chỉ ẩn lại khi đã ra hẳn khỏi màn hình nên khách không thấy nó biến mất.
// - [data-parallax="tốc độ"]: trang trí trôi chậm/nhanh hơn trang khi cuộn.

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initReveal() {
  const items = [...document.querySelectorAll("[data-anim]")];
  if (reducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-in"));
    return;
  }
  let lastY = window.scrollY;
  let direction = "down";
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) > 2) {
      direction = y > lastY ? "down" : "up";
      lastY = y;
    }
  }, { passive: true });

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const item = entry.target;
      if (entry.intersectionRatio >= 0.12) {
        item.dataset.from = direction === "down" ? "below" : "above";
        item.classList.add("is-in");
      } else if (!entry.isIntersecting) {
        item.classList.remove("is-in");
        item.dataset.from = entry.boundingClientRect.top > 0 ? "below" : "above";
      }
    }
  }, { threshold: [0, 0.12] });
  items.forEach((item) => {
    item.dataset.from = "below";
    observer.observe(item);
  });
}

function initParallax() {
  const layers = [...document.querySelectorAll("[data-parallax]")];
  if (!layers.length || reducedMotion()) return;
  let queued = false;
  // Đo vị trí của khối cha (không bị dịch chuyển) để tránh vòng lặp đo – dịch – đo.
  const update = () => {
    queued = false;
    const middle = window.innerHeight / 2;
    for (const layer of layers) {
      const box = layer.parentElement.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) continue;
      const raw = (box.top + box.height / 2 - middle) * Number(layer.dataset.parallax || 0);
      const offset = Math.max(-120, Math.min(120, raw));
      layer.style.setProperty("--parallax", `${offset.toFixed(1)}px`);
    }
  };
  const request = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
}

export function initScrollEffects() {
  initReveal();
  initParallax();
}
