// Album ảnh + xem ảnh lớn. Ảnh ngang tự chiếm trọn hàng.
// Ảnh chỉ bắt đầu tải khi khách cuộn còn cách album ~1200px, nên bố cục đã ổn định trước khi nhìn thấy.
// Khi album đang trên màn hình: ảnh zoom ra vào chậm (CSS) và cứ vài giây hai ảnh cùng chiều lật đổi chỗ.

const grid = document.getElementById("gallery-grid");
const dialog = document.getElementById("lightbox");
const dialogImage = document.getElementById("lightbox-image");
let images = [];
let current = 0;
let shuffleTimer;

const SHUFFLE_EVERY = 3600;
const FLIP_HALF = 380;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function show(index) {
  current = (index + images.length) % images.length;
  dialogImage.src = images[current];
  dialogImage.alt = `Ảnh ${current + 1} trên ${images.length}`;
}

function open(index) {
  show(index);
  if (typeof dialog.showModal === "function") dialog.showModal();
  else window.open(images[index], "_blank", "noopener");
}

// Số ảnh dọc lẻ thì ảnh dọc cuối được cho rộng hết hàng (chỉ áp dụng trên mobile qua CSS).
// Duyệt cả ảnh ngang để gỡ nhãn cũ: ảnh tải xong muộn có thể bị tính là ảnh dọc trước khi biết nó nằm ngang.
function arrange() {
  const tall = [...grid.children].filter((item) => !item.classList.contains("is-wide"));
  const last = tall.length % 2 === 1 ? tall[tall.length - 1] : null;
  for (const item of grid.children) item.classList.toggle("is-feature", item === last);
}

const ready = (tile) => {
  const img = tile.querySelector("img");
  return img.complete && img.naturalWidth > 0;
};

// Chọn ngẫu nhiên hai ảnh cùng chiều (ngang–ngang hoặc dọc–dọc) để khung không bị méo.
function pickPair() {
  const tiles = [...grid.querySelectorAll(".gallery-item")].filter(ready);
  const groups = [
    tiles.filter((tile) => tile.classList.contains("is-wide")),
    tiles.filter((tile) => !tile.classList.contains("is-wide"))
  ].filter((group) => group.length >= 2);
  if (!groups.length) return null;
  const group = groups[Math.floor(Math.random() * groups.length)];
  const first = Math.floor(Math.random() * group.length);
  let second = Math.floor(Math.random() * (group.length - 1));
  if (second >= first) second += 1;
  return [group[first], group[second]];
}

function setIndex(tile, index) {
  tile.dataset.index = String(index);
  tile.setAttribute("aria-label", `Xem ảnh ${index + 1} cỡ lớn`);
}

// Lật nửa vòng, đổi ảnh ở giữa chừng (lúc ảnh đang nghiêng 90°), rồi lật về.
function swapTiles() {
  if (dialog.open || document.hidden) return;
  const pair = pickPair();
  if (!pair) return;
  pair.forEach((tile) => tile.classList.add("is-flipping"));
  window.setTimeout(() => {
    const [a, b] = pair;
    const imgA = a.querySelector("img");
    const imgB = b.querySelector("img");
    [imgA.src, imgB.src] = [imgB.src, imgA.src];
    const indexA = Number(a.dataset.index);
    setIndex(a, Number(b.dataset.index));
    setIndex(b, indexA);
    pair.forEach((tile) => tile.classList.remove("is-flipping"));
  }, FLIP_HALF);
}

// Chỉ chạy chuyển động khi album đang hiện trên màn hình để tiết kiệm pin.
function watchVisibility() {
  if (reducedMotion() || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([entry]) => {
    grid.classList.toggle("is-live", entry.isIntersecting);
    window.clearInterval(shuffleTimer);
    if (entry.isIntersecting) shuffleTimer = window.setInterval(swapTiles, SHUFFLE_EVERY);
  }, { threshold: 0.2 }).observe(grid);
}

function loadImages() {
  for (const img of grid.querySelectorAll("img[data-src]")) {
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  }
}

export function renderGallery(list) {
  images = list;
  grid.replaceChildren();
  document.getElementById("gallery").hidden = images.length === 0;
  images.forEach((src, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gallery-item";
    // Ảnh trong album xuất hiện xen kẽ: từ trái, phóng to, từ phải
    button.dataset.anim = ["left", "zoom", "right"][index % 3];
    button.style.setProperty("--delay", `${(index % 3) * 90}ms`);
    setIndex(button, index);
    // Lớp lật riêng, để hiệu ứng lật không đè lên hiệu ứng xuất hiện (button) và zoom (img)
    const flip = document.createElement("span");
    flip.className = "gallery-flip";
    const img = document.createElement("img");
    img.dataset.src = src;
    img.alt = "";
    img.decoding = "async";
    img.addEventListener("load", () => {
      button.classList.toggle("is-wide", img.naturalWidth > img.naturalHeight * 1.15);
      arrange();
    }, { once: true });
    img.addEventListener("error", () => { button.remove(); arrange(); }, { once: true });
    flip.append(img);
    button.append(flip);
    button.addEventListener("click", () => open(Number(button.dataset.index)));
    grid.append(button);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      loadImages();
    }, { rootMargin: "1200px 0px" });
    observer.observe(grid);
  } else {
    loadImages();
  }
  watchVisibility();

  document.getElementById("lightbox-close").onclick = () => dialog.close();
  document.getElementById("lightbox-prev").onclick = () => show(current - 1);
  document.getElementById("lightbox-next").onclick = () => show(current + 1);
  dialog.onclick = (event) => { if (event.target === dialog) dialog.close(); };
  dialog.onkeydown = (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  };
}
