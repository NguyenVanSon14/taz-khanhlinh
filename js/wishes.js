// Sổ lưu bút trên thiệp: gửi lời chúc và hiện các lời chúc chưa bị ẩn.
import { isWishServiceReady, loadVisibleWishes, sendWish } from "./wish-service.js";

const PAGE_SIZE = 12;
const byId = (id) => document.getElementById(id);
const form = byId("wish-form");
const nameInput = byId("wish-name");
const messageInput = byId("wish-message");
const submitButton = byId("wish-submit");
const formStatus = byId("wish-status");
const boardStatus = byId("wish-board-status");
const list = byId("wish-list");
const moreButton = byId("wish-more");

let wishes = [];
let shown = PAGE_SIZE;
let pending = null;
const dateFormat = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

function setStatus(element, text, isError = false) {
  element.textContent = text;
  element.classList.toggle("is-error", isError);
}

function randomId() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function wishItem(wish) {
  const item = document.createElement("li");
  item.className = "wish-item";
  const message = document.createElement("p");
  message.textContent = wish.message;
  const meta = document.createElement("p");
  meta.className = "wish-meta";
  const name = document.createElement("strong");
  name.textContent = wish.name;
  meta.append(name);
  if (wish.createdAt) {
    const time = document.createElement("time");
    time.dateTime = new Date(wish.createdAt).toISOString();
    time.textContent = dateFormat.format(wish.createdAt);
    meta.append(time);
  }
  item.append(message, meta);
  return item;
}

function renderList() {
  list.replaceChildren(...wishes.slice(0, shown).map((wish, index) => {
    const item = wishItem(wish);
    item.style.setProperty("--i", String(index % PAGE_SIZE));
    return item;
  }));
  moreButton.hidden = wishes.length <= shown;
  if (wishes.length) boardStatus.hidden = true;
  else setStatus(boardStatus, "Hãy là người đầu tiên gửi lời chúc nhé!");
}

async function refresh() {
  boardStatus.hidden = false;
  setStatus(boardStatus, "Đang tải lời chúc…");
  try {
    wishes = await loadVisibleWishes();
    renderList();
  } catch {
    setStatus(boardStatus, "Chưa tải được lời chúc lúc này. Bạn thử tải lại trang sau nhé.", true);
  }
}

function errorText(error) {
  if (error?.code === "ADMIN_ONLY_OPERATION" || error?.code === "OPERATION_NOT_ALLOWED") return "Sổ lưu bút chưa được bật. Bạn thử lại sau nhé.";
  if (error?.status === 401 || error?.code === "Permission denied") return "Lời chúc chưa được chấp nhận. Bạn kiểm tra lại nội dung giúp mình nhé.";
  return "Chưa gửi được do kết nối. Bạn bấm gửi lại nhé — lời chúc sẽ không bị trùng.";
}

async function onSubmit(event) {
  event.preventDefault();
  const name = nameInput.value.replace(/\s+/g, " ").trim();
  const message = messageInput.value.replace(/\r\n?/g, "\n").trim();
  if (!name || name.length > 100) {
    setStatus(formStatus, "Bạn nhập tên (tối đa 100 ký tự) giúp mình nhé.", true);
    nameInput.focus();
    return;
  }
  if (message.length < 3 || message.length > 1000) {
    setStatus(formStatus, "Lời chúc cần từ 3 đến 1000 ký tự.", true);
    messageInput.focus();
    return;
  }
  // Nội dung không đổi thì gửi lại cùng id để tránh trùng.
  if (!pending || pending.name !== name || pending.message !== message) {
    pending = { id: randomId(), name, message, createdAt: Date.now() };
  }
  submitButton.disabled = true;
  setStatus(formStatus, "Đang gửi…");
  try {
    const saved = await sendWish(pending);
    pending = null;
    wishes = [saved, ...wishes.filter((wish) => wish.id !== saved.id)];
    renderList();
    messageInput.value = "";
    updateCount();
    setStatus(formStatus, "Cảm ơn bạn! Lời chúc đã được gửi.");
  } catch (error) {
    setStatus(formStatus, errorText(error), true);
  } finally {
    submitButton.disabled = false;
  }
}

function updateCount() {
  byId("wish-count").textContent = `${messageInput.value.trim().length} / 1000 ký tự`;
}

export function initWishes() {
  messageInput.addEventListener("input", updateCount);
  moreButton.addEventListener("click", () => {
    shown += PAGE_SIZE;
    renderList();
  });

  if (!isWishServiceReady()) {
    for (const field of form.elements) field.disabled = true;
    setStatus(formStatus, "Sổ lưu bút trực tuyến đang được chuẩn bị. Bạn quay lại sau nhé!");
    setStatus(boardStatus, "Chưa có lời chúc được hiển thị.");
    return;
  }

  form.addEventListener("submit", onSubmit);
  // Chỉ kết nối Firebase khi khách cuộn gần tới sổ lưu bút.
  const section = byId("wishes");
  if (!("IntersectionObserver" in window)) {
    refresh();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      refresh();
    }
  }, { rootMargin: "400px 0px" });
  observer.observe(section);
}
