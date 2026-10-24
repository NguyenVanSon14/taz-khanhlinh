// Màn mở thiệp và nhạc nền. Nhạc chỉ phát sau khi khách bấm mở.
// Trình tự (CSS theo body.is-opening): con dấu vỡ → nắp phong bì lật → thư rút ra → hoa nổ → polaroid trượt vào
// → dừng cho khách đọc tên (chạm để bỏ qua) → vào thiệp.
import { burstFlowers, preloadBurst } from "./flower-burst.js";

const cover = document.getElementById("cover");
const openButton = document.getElementById("open-button");
const envelope = cover.querySelector(".envelope");
const page = document.getElementById("page");
const audio = document.getElementById("bg-audio");
const toggle = document.getElementById("music-toggle");
const toggleLabel = document.getElementById("music-label");

// Mốc thời gian (ms) tính từ lúc bấm con dấu; khớp với độ trễ trong css/style.css (phần MÀN MỞ THIỆP)
const BURST_AT = 1700;
const REVEAL_AT = 2600;
const LEAVE_AT = 7000;
const LEAVE_DURATION = 700;
const SPARKLES = 18;
const DROPLETS = 9;
const STARS = 6;
let opened = false;
let leaving = false;
let leaveTimer;
let wantsMusic = true;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateToggle() {
  const playing = !audio.paused;
  toggle.setAttribute("aria-pressed", String(playing));
  toggle.setAttribute("aria-label", playing ? "Tắt nhạc nền" : "Bật nhạc nền");
  toggleLabel.textContent = playing ? "Tắt nhạc" : "Bật nhạc";
}

function playMusic() {
  if (!audio.src) return;
  // Trình duyệt có thể chặn phát; khi đó chỉ để nút ở trạng thái "Bật nhạc".
  audio.play().catch(updateToggle);
}

function finishOpening() {
  cover.hidden = true;
  document.removeEventListener("keydown", leave);
  document.body.classList.remove("is-locked", "is-opening", "is-revealing", "is-leaving");
  document.body.classList.add("is-open");
  page.inert = false;
  if (audio.src) toggle.hidden = false;
  document.getElementById("hero-title").focus({ preventScroll: true });
}

function openInvitation() {
  if (opened) return;
  opened = true;
  openButton.disabled = true;
  // Gọi play() ngay trong sự kiện bấm để không bị chặn tự phát.
  if (wantsMusic) playMusic();
  if (reducedMotion()) {
    finishOpening();
    return;
  }
  document.body.classList.add("is-opening");
  // Hoa nổ từ miệng phong bì, nằm dưới lá thư để không che chữ
  window.setTimeout(() => {
    const mouth = envelope.getBoundingClientRect();
    burstFlowers(mouth.left + mouth.width / 2, mouth.top + mouth.height * 0.2, cover);
  }, BURST_AT);
  window.setTimeout(() => {
    document.body.classList.add("is-revealing");
    cover.addEventListener("click", leave, { once: true });
    document.addEventListener("keydown", leave, { once: true });
  }, REVEAL_AT);
  leaveTimer = window.setTimeout(leave, LEAVE_AT);
}

// Rời màn mở thiệp: tự động sau khi khách đọc thẻ tên, hoặc khi khách chạm/bấm phím.
function leave() {
  if (leaving) return;
  leaving = true;
  window.clearTimeout(leaveTimer);
  document.body.classList.add("is-leaving");
  window.setTimeout(finishOpening, LEAVE_DURATION);
}

// Rải lấp lánh, giọt nước và sao lên nền màn mở thiệp (vị trí, cỡ, nhịp ngẫu nhiên).
function decorateScene() {
  const layer = cover.querySelector(".scene-sparkles");
  const random = (min, max) => min + Math.random() * (max - min);
  const add = (className, count, size, extra) => {
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement("span");
      dot.className = className;
      dot.style.left = `${random(2, 96).toFixed(1)}%`;
      dot.style.top = `${random(2, 94).toFixed(1)}%`;
      dot.style.setProperty("--s", `${random(...size).toFixed(0)}px`);
      dot.style.setProperty("--d", `${random(2.4, 5).toFixed(1)}s`);
      dot.style.setProperty("--delay", `${(-random(0, 5)).toFixed(1)}s`);
      extra?.(dot);
      layer.append(dot);
    }
  };
  add("sparkle", SPARKLES, [8, 22]);
  add("droplet", DROPLETS, [6, 16]);
  add("star", STARS, [12, 26], (dot) => {
    dot.style.setProperty("--c", Math.random() < 0.5 ? "#F5B6C6" : "#FFF7F8");
    dot.style.setProperty("--d", `${random(7, 12).toFixed(1)}s`);
  });
}

export function initOpening() {
  page.inert = true;
  decorateScene();
  openButton.addEventListener("click", openInvitation);
  if (!reducedMotion()) preloadBurst();

  toggle.addEventListener("click", () => {
    if (audio.paused) {
      wantsMusic = true;
      playMusic();
    } else {
      wantsMusic = false;
      audio.pause();
    }
  });
  audio.addEventListener("play", updateToggle);
  audio.addEventListener("pause", updateToggle);
  audio.addEventListener("error", () => {
    toggle.hidden = true;
  });
}

// Gọi sau khi đọc xong invitation.json. Không có nhạc thì ẩn hẳn nút nhạc.
export function setMusicSource(url) {
  if (!url) {
    toggle.hidden = true;
    return;
  }
  // Tải sẵn nhạc trong lúc khách xem màn mở thiệp, để lúc bấm nơ không bị khựng hiệu ứng.
  audio.preload = "auto";
  audio.src = url;
  updateToggle();
  if (opened) {
    toggle.hidden = false;
    if (wantsMusic) playMusic();
  }
}
