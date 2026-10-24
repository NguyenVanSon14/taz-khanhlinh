// Quản lý lời chúc cho admin: xem, tìm, ẩn/hiện, xóa, xuất CSV.
import { deleteWish, loadAllWishes, setWishHidden } from "./wish-service.js";
import { downloadCsv } from "./csv.js";

const byId = (id) => document.getElementById(id);
const list = byId("admin-wish-list");
const summary = byId("wish-summary");
const search = byId("wish-search");
const filter = byId("wish-filter");
let wishes = [];
let bound = false;

const formatTime = (ms) => (ms ? new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh"
}).format(ms) : "");

function errorText(error) {
  if (error?.status === 401 || error?.code === "Permission denied") return "Không có quyền thực hiện. Kiểm tra node admins và rules.";
  return "Lỗi kết nối Firebase. Thử lại sau.";
}

function visibleWishes() {
  const query = search.value.trim().toLocaleLowerCase("vi");
  return wishes.filter((wish) => {
    if (filter.value === "visible" && wish.hidden) return false;
    if (filter.value === "hidden" && !wish.hidden) return false;
    return !query || wish.name.toLocaleLowerCase("vi").includes(query);
  });
}

function actionButton(label, onClick, danger = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = danger ? "btn btn-danger" : "btn btn-light";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

async function toggleHidden(wish, button) {
  button.disabled = true;
  try {
    await setWishHidden(wish.id, !wish.hidden);
    wish.hidden = !wish.hidden;
    render();
  } catch (error) {
    summary.textContent = errorText(error);
    button.disabled = false;
  }
}

async function remove(wish, button) {
  const preview = wish.message.length > 80 ? `${wish.message.slice(0, 80)}…` : wish.message;
  if (!window.confirm(`Xóa vĩnh viễn lời chúc của "${wish.name}"?\n\n${preview}`)) return;
  button.disabled = true;
  try {
    await deleteWish(wish.id);
    wishes = wishes.filter((item) => item.id !== wish.id);
    render();
  } catch (error) {
    summary.textContent = errorText(error);
    button.disabled = false;
  }
}

function wishRow(wish) {
  const item = document.createElement("li");
  item.className = wish.hidden ? "admin-wish is-hidden" : "admin-wish";
  const head = document.createElement("p");
  head.className = "admin-wish-head";
  const name = document.createElement("strong");
  name.textContent = wish.name;
  const meta = document.createElement("span");
  meta.textContent = `${formatTime(wish.createdAt)} · ${wish.hidden ? "Đã ẩn" : "Đang hiện"}`;
  head.append(name, meta);
  const message = document.createElement("p");
  message.className = "admin-wish-message";
  message.textContent = wish.message;
  const actions = document.createElement("div");
  actions.className = "row-actions";
  const hideButton = actionButton(wish.hidden ? "Hiện lại" : "Ẩn", () => toggleHidden(wish, hideButton));
  const deleteButton = actionButton("Xóa", () => remove(wish, deleteButton), true);
  actions.append(hideButton, deleteButton);
  item.append(head, message, actions);
  return item;
}

function render() {
  const rows = visibleWishes();
  const hiddenCount = wishes.filter((wish) => wish.hidden).length;
  list.replaceChildren(...rows.map(wishRow));
  summary.textContent = `${wishes.length} lời chúc (${hiddenCount} đã ẩn) · đang xem ${rows.length}.`;
}

async function reload() {
  summary.textContent = "Đang tải lời chúc…";
  try {
    wishes = await loadAllWishes();
    render();
  } catch (error) {
    summary.textContent = errorText(error);
  }
}

export function initWishManager() {
  if (!bound) {
    bound = true;
    search.addEventListener("input", render);
    filter.addEventListener("change", render);
    byId("wish-refresh").addEventListener("click", reload);
    byId("wish-export").addEventListener("click", () => {
      downloadCsv("loi-chuc.csv", ["thời gian", "tên", "lời chúc", "trạng thái"],
        visibleWishes().map((wish) => [formatTime(wish.createdAt), wish.name, wish.message, wish.hidden ? "đã ẩn" : "đang hiện"]));
    });
  }
  return reload();
}

export function clearWishManager() {
  wishes = [];
  list.replaceChildren();
  summary.textContent = "";
}
