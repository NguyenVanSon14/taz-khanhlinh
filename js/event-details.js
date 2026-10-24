// Ngày giờ, lịch tháng, đếm ngược và địa điểm. Giờ Việt Nam cố định UTC+7 (không có giờ mùa hè).

const TIME_ZONE = "Asia/Ho_Chi_Minh";
const byId = (id) => document.getElementById(id);
let timer;

function eventInstant(date, time) {
  return new Date(`${date}T${time || "00:00"}:00+07:00`);
}

function renderDate(date, time) {
  const [year, month, day] = date.split("-");
  const instant = eventInstant(date, "12:00");
  const weekday = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: TIME_ZONE }).format(instant);
  byId("event-weekday").textContent = weekday;
  byId("event-day").textContent = day;
  byId("event-month").textContent = `Tháng ${Number(month)}`;
  byId("event-year").textContent = year;
  for (const element of document.querySelectorAll('[data-date="short"]')) {
    element.textContent = `${day} · ${month} · ${year}`;
  }
  const timeLine = byId("event-time");
  timeLine.hidden = !time;
  if (time) timeLine.textContent = `Lúc ${time.replace(":", " giờ ")}`;
}

// Lịch tháng bắt đầu từ Thứ Hai, đánh dấu ngày lễ.
function renderCalendar(date) {
  const [year, month, day] = date.split("-").map(Number);
  const calendar = byId("calendar");
  calendar.replaceChildren();
  for (const label of ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]) {
    const head = document.createElement("span");
    head.className = "cal-head";
    head.textContent = label;
    calendar.append(head);
  }
  const firstWeekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let i = 0; i < firstWeekday; i += 1) calendar.append(document.createElement("span"));
  for (let d = 1; d <= daysInMonth; d += 1) {
    const cell = document.createElement("span");
    cell.className = d === day ? "cal-day is-event" : "cal-day";
    cell.textContent = String(d);
    cell.style.setProperty("--i", String(d));
    calendar.append(cell);
  }
}

// Có giờ: đếm ngày/giờ/phút/giây. Chưa có giờ: chỉ đếm số ngày, không đoán giờ.
function startCountdown(date, time) {
  const box = byId("countdown");
  const note = byId("countdown-note");
  const target = eventInstant(date, time).getTime();
  const daysOnly = !time;
  box.classList.toggle("is-days-only", daysOnly);
  for (const unit of box.querySelectorAll('[data-unit="time"]')) unit.hidden = daysOnly;

  const tick = () => {
    const now = Date.now();
    if (daysOnly) {
      const todayVN = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
      const days = Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${todayVN}T00:00:00Z`)) / 86400000);
      if (days > 0) {
        box.hidden = false;
        byId("cd-days").textContent = String(days);
        note.hidden = true;
      } else {
        box.hidden = true;
        note.hidden = false;
        note.textContent = days === 0 ? "Hôm nay là ngày chung vui!" : "Cảm ơn bạn đã cùng chung vui trong ngày đặc biệt này.";
      }
      return;
    }
    const left = target - now;
    if (left <= 0) {
      box.hidden = true;
      note.hidden = false;
      note.textContent = "Buổi lễ đã bắt đầu — cảm ơn bạn đã cùng chung vui!";
      window.clearInterval(timer);
      return;
    }
    box.hidden = false;
    note.hidden = true;
    const total = Math.floor(left / 1000);
    byId("cd-days").textContent = String(Math.floor(total / 86400));
    byId("cd-hours").textContent = String(Math.floor((total % 86400) / 3600)).padStart(2, "0");
    byId("cd-minutes").textContent = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    byId("cd-seconds").textContent = String(total % 60).padStart(2, "0");
  };

  window.clearInterval(timer);
  tick();
  timer = window.setInterval(tick, daysOnly ? 60000 : 1000);
}

function renderLocation(data) {
  const section = byId("location");
  const link = byId("map-link");
  link.hidden = !data.mapUrl;
  if (data.mapUrl) link.href = data.mapUrl;
  section.hidden = !(data.venue || data.address || data.mapUrl);
}

export function renderEventDetails(data) {
  if (data.date) {
    renderDate(data.date, data.time);
    renderCalendar(data.date);
    startCountdown(data.date, data.time);
  } else {
    byId("event").hidden = true;
  }
  renderLocation(data);
}
