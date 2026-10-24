// Khởi động thiệp: tên khách → màn mở thiệp → nội dung từ invitation.json → các phần phụ.
import { readGuestName, renderGuestName } from "./guest-name.js";
import { initOpening, setMusicSource } from "./opening.js";
import { loadInvitation } from "./invitation-data.js";
import { renderEventDetails } from "./event-details.js";
import { renderGallery } from "./gallery.js";
import { initWishes } from "./wishes.js";

function renderFields(data) {
  const study = [data.degree, data.major, data.university].filter(Boolean).join(" · ");
  const values = { ...data, study };
  for (const element of document.querySelectorAll("[data-field]")) {
    const value = values[element.dataset.field] || element.dataset.fallback || "";
    element.textContent = value;
    element.hidden = !value;
  }
  for (const img of document.querySelectorAll("[data-image]")) {
    const src = data[img.dataset.image];
    if (src) img.src = src;
    const focus = data[`${img.dataset.image}Focus`];
    if (focus) img.style.objectPosition = focus;
  }
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  // Mỗi khối chỉ hiện dần một lần.
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  items.forEach((item) => observer.observe(item));
}

renderGuestName(readGuestName());
initOpening();

const { data, ok } = await loadInvitation();
// Không đọc được invitation.json thì giữ nguyên nội dung tĩnh trong HTML.
if (ok) {
  renderFields(data);
  document.getElementById("letter").hidden = !data.message;
  renderEventDetails(data);
}
renderGallery(data.galleryImages);
setMusicSource(data.audioUrl);
document.body.classList.add("js-ready");
initReveal();
initWishes();
