// Hiệu ứng hoa nổ: hoa ly, hoa nhỏ, cánh hoa và ngọc trai bung ra từ một điểm rồi rơi xuống.
// Dùng Web Animations API, mỗi hạt tự xóa khi xong nên không chạy ngầm mãi.

const random = (min, max) => min + Math.random() * (max - min);
const IMAGES = ["assets/decor/lily-bloom.svg", "assets/decor/blossom.svg"];

// Giải mã ảnh hoa trước (lúc khách còn xem màn mở thiệp) để lúc nổ không bị khựng.
export function preloadBurst() {
  for (const src of IMAGES) {
    const img = new Image();
    img.src = src;
    img.decode?.().catch(() => {});
  }
}

function makeParticle(index) {
  const kind = index % 7;
  if (kind === 0 || kind === 4) {
    const img = document.createElement("img");
    img.src = kind === 0 ? IMAGES[0] : IMAGES[1];
    img.alt = "";
    img.className = kind === 0 ? "burst-item burst-lily" : "burst-item burst-blossom";
    return img;
  }
  const span = document.createElement("span");
  span.className = kind === 6 ? "burst-item burst-pearl" : "burst-item burst-petal";
  return span;
}

// container: nơi đặt lớp hoa (mặc định cả trang). Đặt trong màn mở thiệp để hoa nằm dưới thẻ tên.
export function burstFlowers(x, y, container = document.body, count = window.innerWidth < 600 ? 46 : 64) {
  const layer = document.createElement("div");
  layer.className = "burst-layer";
  layer.setAttribute("aria-hidden", "true");
  container.append(layer);

  const reach = Math.min(window.innerWidth, window.innerHeight) * 0.55;
  const animations = [];
  for (let i = 0; i < count; i += 1) {
    const item = makeParticle(i);
    item.style.left = `${x}px`;
    item.style.top = `${y}px`;
    layer.append(item);

    // Bung ra theo mọi hướng, hơi lệch lên trên, rồi rơi xuống và mờ dần
    const angle = (i / count) * Math.PI * 2 + random(-0.25, 0.25);
    const distance = random(reach * 0.35, reach);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - reach * 0.18;
    const fall = random(180, 360);
    const drift = random(-50, 50);
    const spin = random(-420, 420);
    const scale = random(0.7, 1.15);
    const start = "translate(-50%, -50%)";
    animations.push(item.animate([
      { transform: `${start} scale(0.1) rotate(0deg)`, opacity: 0, easing: "ease-out" },
      { transform: `${start} translate(${dx * 0.2}px, ${dy * 0.2}px) scale(${scale}) rotate(${spin * 0.1}deg)`, opacity: 1, offset: 0.08, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" },
      { transform: `${start} translate(${dx}px, ${dy}px) scale(${scale}) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.42, easing: "ease-in" },
      { transform: `${start} translate(${dx + drift}px, ${dy + fall}px) scale(${scale * 0.85}) rotate(${spin}deg)`, opacity: 0 }
    ], {
      duration: random(2300, 3300),
      delay: random(0, 120),
      fill: "both"
    }).finished.catch(() => {}));
  }
  Promise.all(animations).then(() => layer.remove());
}

// Cánh hoa rơi nhẹ suốt lúc xem thiệp (ít hạt, chạy bằng CSS nên nhẹ máy).
export function startPetalRain(count = window.innerWidth < 600 ? 7 : 11) {
  if (document.querySelector(".petal-rain")) return;
  const layer = document.createElement("div");
  layer.className = "petal-rain";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement(i % 4 === 0 ? "img" : "span");
    if (petal.tagName === "IMG") {
      petal.src = IMAGES[1];
      petal.alt = "";
    }
    petal.className = "rain-item";
    const duration = random(11, 18);
    petal.style.left = `${random(2, 96)}%`;
    petal.style.setProperty("--sway", `${random(-70, 70).toFixed(0)}px`);
    petal.style.setProperty("--spin", `${random(240, 720).toFixed(0)}deg`);
    petal.style.setProperty("--size", random(0.7, 1.2).toFixed(2));
    petal.style.animationDuration = `${duration.toFixed(1)}s`;
    // Độ trễ âm để cánh hoa rải đều ngay từ đầu thay vì rơi cùng lúc
    petal.style.animationDelay = `${(-random(0, duration)).toFixed(1)}s`;
    layer.append(petal);
  }
  document.body.append(layer);
}
