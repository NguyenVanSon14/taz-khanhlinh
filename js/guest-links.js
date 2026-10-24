// Tạo link mời riêng hàng loạt: mỗi dòng một khách → link có ?name=…
import { cleanGuestName } from "./guest-name.js";
import { copyText, downloadCsv } from "./csv.js";

const byId = (id) => document.getElementById(id);
const status = byId("links-status");
let links = [];

function buildLinks(baseUrl, text) {
  const base = new URL(baseUrl);
  if (!["http:", "https:"].includes(base.protocol)) throw new Error("INVALID_URL");
  base.search = "";
  base.hash = "";
  const seen = new Set();
  const result = [];
  for (const line of text.split(/\r?\n/)) {
    const name = cleanGuestName(line);
    const key = name.toLocaleLowerCase("vi");
    if (!name || seen.has(key)) continue;
    seen.add(key);
    const url = new URL(base);
    // searchParams tự mã hóa dấu tiếng Việt và khoảng trắng đúng chuẩn.
    url.searchParams.set("name", name);
    result.push({ name, url: url.href });
  }
  return result;
}

function linkRow({ name, url }) {
  const item = document.createElement("li");
  item.className = "link-row";
  const title = document.createElement("strong");
  title.textContent = name;
  const field = document.createElement("input");
  field.readOnly = true;
  field.value = url;
  field.setAttribute("aria-label", `Link mời ${name}`);
  const actions = document.createElement("div");
  actions.className = "row-actions";
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "btn btn-light";
  copy.textContent = "Sao chép";
  copy.addEventListener("click", async () => {
    if (await copyText(url)) {
      status.textContent = `Đã sao chép link của ${name}.`;
    } else {
      field.select();
      status.textContent = "Trình duyệt chặn sao chép. Link đã được chọn, nhấn Ctrl+C để sao chép.";
    }
  });
  const open = document.createElement("a");
  open.className = "btn btn-light";
  open.href = url;
  open.target = "_blank";
  open.rel = "noopener noreferrer";
  open.textContent = "Mở thử";
  actions.append(copy, open);
  item.append(title, field, actions);
  return item;
}

export function initGuestLinks(defaultUrl) {
  byId("site-url").value = defaultUrl;

  byId("links-form").addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      links = buildLinks(byId("site-url").value.trim(), byId("guest-names").value);
    } catch {
      status.textContent = "Đường dẫn thiệp chưa hợp lệ (cần bắt đầu bằng https://).";
      byId("site-url").focus();
      return;
    }
    byId("links-list").replaceChildren(...links.map(linkRow));
    byId("links-result").hidden = links.length === 0;
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(byId("site-url").value.trim()).hostname);
    status.textContent = !links.length
      ? "Bạn nhập ít nhất một tên nhé."
      : local
        ? `Đã tạo ${links.length} link THỬ trên máy này — khách không mở được. Deploy thiệp xong, nhập đường dẫn thật rồi tạo lại để gửi khách.`
        : `Đã tạo ${links.length} link. Nên mở thử vài link trước khi gửi.`;
  });

  byId("copy-all-links").addEventListener("click", async () => {
    const text = links.map(({ name, url }) => `${name}: ${url}`).join("\n");
    status.textContent = (await copyText(text)) ? `Đã sao chép ${links.length} link.` : "Trình duyệt chặn sao chép. Hãy dùng Tải CSV.";
  });

  byId("download-links").addEventListener("click", () => {
    downloadCsv("link-moi-khach.csv", ["tên", "link"], links.map(({ name, url }) => [name, url]));
  });
}
