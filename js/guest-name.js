// Tên khách lấy từ ?name= (ưu tiên) hoặc ?guest= (link cũ). Luôn hiển thị bằng textContent.

export const GUEST_FALLBACK = "Quý khách";
const MAX_LENGTH = 80;

export function cleanGuestName(value) {
  if (typeof value !== "string") return "";
  const text = value
    .normalize("NFC")
    // Ký tự điều khiển, ký tự vô hình và ký tự đảo chiều chữ → khoảng trắng
    .replace(/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁠-⁯﻿�]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Cắt theo ký tự Unicode để không làm vỡ ký tự nhiều byte; ưu tiên cắt ở khoảng trắng
  const chars = Array.from(text);
  if (chars.length <= MAX_LENGTH) return text;
  const cut = chars.slice(0, MAX_LENGTH).join("");
  const lastSpace = cut.lastIndexOf(" ");
  return (chars[MAX_LENGTH] !== " " && lastSpace > MAX_LENGTH * 0.6 ? cut.slice(0, lastSpace) : cut).trim();
}

// URLSearchParams đã tự giải mã %XX và dấu +, không decode thêm lần nữa.
export function readGuestName(search = window.location.search) {
  const params = new URLSearchParams(search);
  return cleanGuestName(params.get("name") ?? "") || cleanGuestName(params.get("guest") ?? "");
}

export function renderGuestName(name) {
  for (const element of document.querySelectorAll("[data-guest-name]")) {
    element.textContent = name || GUEST_FALLBACK;
  }
  document.body.classList.toggle("has-guest", Boolean(name));
  if (name) document.title = `Kính mời ${name} · Lễ Tốt Nghiệp`;
}
