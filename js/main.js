// Khởi động thiệp: tên khách → màn mở thiệp → nội dung từ invitation.json → các phần phụ.
import { readGuestName, renderGuestName } from "./guest-name.js";
import { initOpening, setMusicSource } from "./opening.js";
import { loadInvitation } from "./invitation-data.js";
import { renderEventDetails } from "./event-details.js";
import { renderGallery } from "./gallery.js";
import { initWishes } from "./wishes.js";
import { initScrollEffects } from "./scroll-effects.js";

function renderFields(data) {
  // Tên ngắn (thường là tên gọi) dùng ở khung tên, chữ ký và nút gửi lời chúc; thiếu thì dùng họ tên đầy đủ.
  const values = { ...data, shortName: data.shortName || data.graduateName };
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
initScrollEffects();
initWishes();
