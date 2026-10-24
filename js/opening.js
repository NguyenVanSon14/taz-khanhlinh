// Màn mở thiệp và nhạc nền. Nhạc chỉ phát sau khi khách bấm mở.
// Trình tự: tháo nơ → hoa nổ → thẻ tên khách bật ra (dừng ~2 giây, chạm để bỏ qua) → vào thiệp.
import { burstFlowers, preloadBurst, startPetalRain } from "./flower-burst.js";

const cover = document.getElementById("cover");
const openButton = document.getElementById("open-button");
const page = document.getElementById("page");
const audio = document.getElementById("bg-audio");
const toggle = document.getElementById("music-toggle");
const toggleLabel = document.getElementById("music-label");

// Mốc thời gian (ms) tính từ lúc bấm nơ
const BURST_AT = 450;
const CARD_AT = 600;
const LEAVE_AT = 3000;
const LEAVE_DURATION = 700;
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
  if (!reducedMotion()) startPetalRain();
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
  // Hoa nổ từ nút thắt của nơ, nằm dưới thẻ tên để không che chữ
  const bow = openButton.getBoundingClientRect();
  window.setTimeout(() => burstFlowers(bow.left + bow.width / 2, bow.top + bow.height * 0.37, cover), BURST_AT);
  window.setTimeout(() => {
    document.body.classList.add("is-revealing");
    cover.addEventListener("click", leave, { once: true });
    document.addEventListener("keydown", leave, { once: true });
  }, CARD_AT);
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

export function initOpening() {
  page.inert = true;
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
