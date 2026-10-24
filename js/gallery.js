// Album ảnh + xem ảnh lớn. Ảnh ngang tự chiếm trọn hàng.
// Ảnh chỉ bắt đầu tải khi khách cuộn còn cách album ~1200px, nên bố cục đã ổn định trước khi nhìn thấy.

const grid = document.getElementById("gallery-grid");
const dialog = document.getElementById("lightbox");
const dialogImage = document.getElementById("lightbox-image");
let images = [];
let current = 0;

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
function arrange() {
  const tall = [...grid.children].filter((item) => !item.classList.contains("is-wide"));
  tall.forEach((item, index) => item.classList.toggle("is-feature", tall.length % 2 === 1 && index === tall.length - 1));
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
    button.setAttribute("aria-label", `Xem ảnh ${index + 1} cỡ lớn`);
    const img = document.createElement("img");
    img.dataset.src = src;
    img.alt = "";
    img.decoding = "async";
    img.addEventListener("load", () => {
      button.classList.toggle("is-wide", img.naturalWidth > img.naturalHeight * 1.15);
      arrange();
    }, { once: true });
    img.addEventListener("error", () => { button.remove(); arrange(); }, { once: true });
    button.append(img);
    button.addEventListener("click", () => open(index));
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

  document.getElementById("lightbox-close").onclick = () => dialog.close();
  document.getElementById("lightbox-prev").onclick = () => show(current - 1);
  document.getElementById("lightbox-next").onclick = () => show(current + 1);
  dialog.onclick = (event) => { if (event.target === dialog) dialog.close(); };
  dialog.onkeydown = (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  };
}
