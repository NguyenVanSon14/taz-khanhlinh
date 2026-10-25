// Đọc invitation.json và làm sạch. Trường nào thiếu/sai định dạng thì để rỗng để giao diện tự ẩn.

const TEXT_LIMITS = {
  graduateName: 120,
  shortName: 60,
  degree: 120,
  major: 160,
  university: 200,
  venue: 200,
  address: 300,
  message: 1500
};

const IMAGE_FIELDS = ["coverImage", "invitationImage", "closingImage", "countdownBackground", "polaroidImage", "panelImage"];

// Bỏ ký tự điều khiển; message giữ xuống dòng, các trường khác gộp về một dòng.
export function cleanText(value, max, keepLines = false) {
  if (typeof value !== "string") return "";
  let text = value.normalize("NFC").replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F​-‏‪-‮⁦-⁩﻿]/g, "");
  text = keepLines
    ? text.replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n")
    : text.replace(/\s+/g, " ");
  return Array.from(text.trim()).slice(0, max).join("").trim();
}

// Chỉ nhận đường dẫn nội bộ hoặc http(s); chặn javascript:, data:…
export function safeUrl(value, { httpsOnly = false } = {}) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value.trim(), document.baseURI);
    if (httpsOnly ? url.protocol !== "https:" : !["http:", "https:"].includes(url.protocol)) return "";
    return url.href;
  } catch {
    return "";
  }
}

export function validDate(value) {
  const match = typeof value === "string" && value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "";
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? value : "";
}

export const validTime = (value) => (typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : "");

// Điểm lấy nét của ảnh: "ngang% dọc%", ví dụ "50% 10%" (0% = sát trái/trên, 100% = sát phải/dưới).
export function validFocus(value) {
  const match = typeof value === "string" && value.trim().match(/^(\d{1,3})% (\d{1,3})%$/);
  return match && Number(match[1]) <= 100 && Number(match[2]) <= 100 ? `${match[1]}% ${match[2]}%` : "";
}

export function normalizeInvitation(raw) {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const data = {};
  for (const [key, max] of Object.entries(TEXT_LIMITS)) data[key] = cleanText(source[key], max, key === "message");
  data.date = validDate(source.date);
  data.time = data.date ? validTime(source.time) : "";
  data.mapUrl = safeUrl(source.mapUrl, { httpsOnly: true });
  data.siteUrl = safeUrl(source.siteUrl, { httpsOnly: true });
  data.audioUrl = safeUrl(source.audioUrl);
  for (const key of IMAGE_FIELDS) {
    data[key] = safeUrl(source[key]);
    data[`${key}Focus`] = validFocus(source[`${key}Focus`]);
  }
  data.galleryImages = (Array.isArray(source.galleryImages) ? source.galleryImages : [])
    .map((item) => safeUrl(item))
    .filter(Boolean)
    .slice(0, 12);
  return data;
}

export async function loadInvitation() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(new URL("../invitation.json", import.meta.url), { cache: "no-cache", signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { data: normalizeInvitation(await response.json()), ok: true };
  } catch {
    return { data: normalizeInvitation({}), ok: false };
  } finally {
    clearTimeout(timer);
  }
}
