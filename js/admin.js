// Khởi động trang quản trị: tạo link mời (không cần đăng nhập) + đăng nhập để quản lý lời chúc.
import { loadInvitation } from "./invitation-data.js";
import { initGuestLinks } from "./guest-links.js";
import { initWishManager, clearWishManager } from "./wish-manager.js";
import { isWishServiceReady, signInAdmin, signOutAdmin } from "./wish-service.js";

const byId = (id) => document.getElementById(id);
const loginForm = byId("login-form");
const loginStatus = byId("login-status");
const loginButton = byId("login-submit");
let failures = 0;

function loginError(error) {
  switch (error?.code) {
    case "NOT_ADMIN": return "Tài khoản này không có quyền quản trị.";
    case "NOT_CONFIGURED": return "Chưa cấu hình Firebase trong js/firebase-config.js.";
    case "TOO_MANY_ATTEMPTS_TRY_LATER": return "Đăng nhập sai quá nhiều lần. Firebase tạm khóa, thử lại sau.";
    case "USER_DISABLED": return "Tài khoản đã bị vô hiệu hóa.";
    case "INVALID_LOGIN_CREDENTIALS":
    case "INVALID_PASSWORD":
    case "EMAIL_NOT_FOUND":
    case "INVALID_EMAIL": return "Email hoặc mật khẩu không đúng.";
    default: return "Không đăng nhập được. Kiểm tra kết nối và cấu hình Firebase.";
  }
}

// Sai nhiều lần thì khóa nút một lúc (Firebase cũng tự giới hạn phía máy chủ).
function lockAfterFailure() {
  failures += 1;
  if (failures < 3) return;
  const seconds = Math.min(10 * 2 ** (failures - 3), 300);
  loginButton.disabled = true;
  setTimeout(() => { loginButton.disabled = false; }, seconds * 1000);
  loginStatus.textContent += ` Thử lại sau ${seconds} giây.`;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = byId("login-email").value.trim();
  const password = byId("login-password").value;
  if (!email || !password) {
    loginStatus.textContent = "Nhập email và mật khẩu.";
    return;
  }
  loginButton.disabled = true;
  loginStatus.textContent = "Đang đăng nhập…";
  try {
    const admin = await signInAdmin(email, password);
    failures = 0;
    byId("login-password").value = "";
    loginForm.hidden = true;
    byId("manager").hidden = false;
    byId("admin-email").textContent = admin.email;
    loginStatus.textContent = "";
    await initWishManager();
  } catch (error) {
    loginStatus.textContent = loginError(error);
    if (error?.code !== "NOT_CONFIGURED") lockAfterFailure();
  } finally {
    if (failures < 3) loginButton.disabled = false;
  }
});

byId("logout").addEventListener("click", () => {
  signOutAdmin();
  clearWishManager();
  byId("manager").hidden = true;
  loginForm.hidden = false;
  loginStatus.textContent = "Đã đăng xuất.";
});

if (!isWishServiceReady()) {
  loginStatus.textContent = "Chưa cấu hình Firebase (js/firebase-config.js) nên chưa quản lý được lời chúc.";
}

// Chạy thử trên máy (localhost): tạo link tới bản trên máy để mở thử được ngay.
// Đã deploy: dùng siteUrl trong invitation.json.
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const { data } = await loadInvitation();
initGuestLinks(isLocal
  ? new URL("index.html", window.location.href).href
  : data.siteUrl || new URL("/khanhlinh", window.location.origin).href);
