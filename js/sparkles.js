// Hiệu ứng mở thiệp:
// - burstSparkles: ánh nhũ vàng, lấp lánh trắng, ngọc trai và vài cánh hồng bung ra từ con dấu rồi rơi xuống.
// - glitterShower: một đợt kim tuyến vàng rơi khi vừa vào thiệp, tự xóa khi xong.
// Dùng Web Animations API, mỗi hạt tự xóa khi xong nên không chạy ngầm mãi.

const random = (min, max) => min + Math.random() * (max - min);
const KINDS = ["burst-glint", "burst-glint", "burst-spark", "burst-glint", "burst-pearl", "burst-spark", "burst-petal"];

export function burstSparkles(x, y, container = document.body, count = window.innerWidth < 600 ? 56 : 76) {
  const layer = document.createElement("div");
  layer.className = "burst-layer";
  layer.setAttribute("aria-hidden", "true");
  container.append(layer);

  const reach = Math.min(window.innerWidth, window.innerHeight) * 0.5;
  const animations = [];
  for (let i = 0; i < count; i += 1) {
    const item = document.createElement("span");
    item.className = `burst-item ${KINDS[i % KINDS.length]}`;
    item.style.left = `${x}px`;
    item.style.top = `${y}px`;
    layer.append(item);

    // Bung ra theo mọi hướng, hơi lệch lên trên, rồi rơi xuống và mờ dần
    const angle = (i / count) * Math.PI * 2 + random(-0.3, 0.3);
    const distance = random(reach * 0.3, reach);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - reach * 0.2;
    const fall = random(140, 300);
    const spin = random(-360, 360);
    const scale = random(0.6, 1.3);
    const start = "translate(-50%, -50%)";
    animations.push(item.animate([
      { transform: `${start} scale(0.1) rotate(0deg)`, opacity: 0, easing: "ease-out" },
      { transform: `${start} translate(${dx * 0.25}px, ${dy * 0.25}px) scale(${scale}) rotate(${spin * 0.1}deg)`, opacity: 1, offset: 0.1, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" },
      { transform: `${start} translate(${dx}px, ${dy}px) scale(${scale}) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
      { transform: `${start} translate(${dx + random(-40, 40)}px, ${dy + fall}px) scale(${scale * 0.6}) rotate(${spin}deg)`, opacity: 0 }
    ], {
      duration: random(1900, 2800),
      delay: random(0, 100),
      fill: "both"
    }).finished.catch(() => {}));
  }
  Promise.all(animations).then(() => layer.remove());
}

export function glitterShower(count = window.innerWidth < 600 ? 34 : 54) {
  const layer = document.createElement("div");
  layer.className = "glitter-rain";
  layer.setAttribute("aria-hidden", "true");
  const animations = [];
  for (let i = 0; i < count; i += 1) {
    const bit = document.createElement("span");
    bit.className = i % 3 === 0 ? "glitter-bit is-star" : "glitter-bit";
    bit.style.left = `${random(0, 100).toFixed(1)}%`;
    bit.style.setProperty("--size", `${random(4, i % 3 === 0 ? 14 : 8).toFixed(0)}px`);
    layer.append(bit);
    const drift = random(-60, 60);
    animations.push(bit.animate([
      { transform: "translate(0, -20px) rotate(0deg)", opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { opacity: 1, offset: 0.7 },
      { transform: `translate(${drift}px, ${random(55, 100)}vh) rotate(${random(180, 540)}deg)`, opacity: 0 }
    ], {
      duration: random(1800, 3200),
      delay: random(0, 900),
      easing: "cubic-bezier(0.3, 0.2, 0.6, 1)",
      fill: "both"
    }).finished.catch(() => {}));
  }
  document.body.append(layer);
  Promise.all(animations).then(() => layer.remove());
}
