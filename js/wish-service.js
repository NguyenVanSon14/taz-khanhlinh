// Gọi Firebase qua REST (không cần SDK): Auth + Realtime Database.
// Khách: đăng nhập ẩn danh, chỉ đọc lời chúc chưa ẩn và tạo lời chúc mới.
// Admin: đăng nhập Email/Password, quyền admin do node "admins" trong database quyết định.
import { firebaseConfig, wishConfig } from "./firebase-config.js";

const GUEST_SESSION_KEY = "taz-khanhlinh-guest-session";
const SAFE_SEGMENT = /^[A-Za-z0-9_-]+$/;
let guestSession = null;
let adminSession = null;

export function isWishServiceReady() {
  if (!firebaseConfig.apiKey || !wishConfig.path.split("/").every((part) => SAFE_SEGMENT.test(part))) return false;
  try {
    const url = new URL(firebaseConfig.databaseURL);
    return url.protocol === "https:" && /\.(firebaseio\.com|firebasedatabase\.app)$/.test(url.hostname) && url.pathname === "/";
  } catch {
    return false;
  }
}

async function request(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      redirect: "error",
      headers: { "Content-Type": "application/json" }
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const error = new Error("Firebase request failed");
      error.status = response.status;
      error.code = payload?.error?.message || payload?.error || "REQUEST_FAILED";
      throw error;
    }
    return payload;
  } finally {
    clearTimeout(timer);
  }
}

const authUrl = (method) => `https://identitytoolkit.googleapis.com/v1/accounts:${method}?key=${encodeURIComponent(firebaseConfig.apiKey)}`;

function toSession(result, extra = {}) {
  const token = result.idToken || result.id_token;
  const uid = result.localId || result.user_id;
  const refreshToken = result.refreshToken || result.refresh_token;
  if (!token || !uid) throw new Error("Auth unavailable");
  const seconds = Number(result.expiresIn || result.expires_in || 3600);
  return { token, uid, refreshToken, expiresAt: Date.now() + (seconds - 60) * 1000, ...extra };
}

async function refreshSession(session) {
  const result = await request(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(firebaseConfig.apiKey)}`, {
    method: "POST",
    body: JSON.stringify({ grant_type: "refresh_token", refresh_token: session.refreshToken })
  });
  return toSession(result, { email: session.email });
}

function dbUrl(segments, params = {}) {
  const path = [...wishConfig.path.split("/"), ...segments].map(encodeURIComponent).join("/");
  const url = new URL(`${firebaseConfig.databaseURL.replace(/\/$/, "")}/${path}.json`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url;
}

function normalizeWishes(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return [];
  return Object.entries(payload)
    .map(([id, wish]) => ({
      id,
      name: typeof wish?.name === "string" ? wish.name.trim().slice(0, 100) : "",
      message: typeof wish?.message === "string" ? wish.message.trim().slice(0, 1000) : "",
      createdAt: Number(wish?.createdAt) || 0,
      hidden: wish?.hidden === true
    }))
    .filter((wish) => wish.name && wish.message.length >= 3)
    .sort((a, b) => b.createdAt - a.createdAt);
}

// ---------- Khách ----------

// Giữ phiên ẩn danh trong trình duyệt để không tạo tài khoản mới mỗi lần mở thiệp.
async function getGuestSession() {
  if (guestSession && guestSession.expiresAt > Date.now()) return guestSession;
  if (!guestSession) {
    try { guestSession = JSON.parse(localStorage.getItem(GUEST_SESSION_KEY)); } catch { guestSession = null; }
  }
  try {
    if (guestSession?.refreshToken && guestSession.expiresAt <= Date.now()) guestSession = await refreshSession(guestSession);
  } catch {
    guestSession = null;
  }
  if (!guestSession?.token || guestSession.expiresAt <= Date.now()) {
    guestSession = toSession(await request(authUrl("signUp"), { method: "POST", body: JSON.stringify({ returnSecureToken: true }) }));
  }
  try { localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(guestSession)); } catch { /* bộ nhớ bị chặn: dùng phiên tạm */ }
  return guestSession;
}

export async function loadVisibleWishes() {
  if (!isWishServiceReady()) return [];
  const session = await getGuestSession();
  // Rules chỉ cho khách đọc đúng truy vấn hidden == false.
  const url = dbUrl([], { orderBy: '"hidden"', equalTo: "false", auth: session.token });
  return normalizeWishes(await request(url, { method: "GET" }));
}

// Dùng lại cùng id + createdAt khi gửi lại, nên mạng chập chờn cũng không tạo bản trùng.
export async function sendWish({ id, name, message, createdAt }) {
  if (!isWishServiceReady()) throw new Error("NOT_CONFIGURED");
  if (!/^[a-f0-9]{32}$/.test(id) || !name || name.length > 100 || message.length < 3 || message.length > 1000) {
    throw new Error("INVALID_WISH");
  }
  const session = await getGuestSession();
  const body = { name, message, createdAt, authorId: session.uid, hidden: false };
  await request(dbUrl([id], { auth: session.token }), { method: "PUT", body: JSON.stringify(body) });
  return { id, name, message, createdAt, hidden: false };
}

// ---------- Admin ----------

async function getAdminToken() {
  if (!adminSession) throw Object.assign(new Error("NOT_SIGNED_IN"), { code: "NOT_SIGNED_IN" });
  if (adminSession.expiresAt <= Date.now()) adminSession = await refreshSession(adminSession);
  return adminSession.token;
}

export async function signInAdmin(email, password) {
  if (!isWishServiceReady()) throw Object.assign(new Error("NOT_CONFIGURED"), { code: "NOT_CONFIGURED" });
  const result = await request(authUrl("signInWithPassword"), {
    method: "POST",
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  const session = toSession(result, { email: result.email || email });
  // Quyền admin chỉ tin dữ liệu trong database, không tin trình duyệt.
  const adminsUrl = new URL(`${firebaseConfig.databaseURL.replace(/\/$/, "")}/${wishConfig.adminsPath}/${encodeURIComponent(session.uid)}.json`);
  adminsUrl.searchParams.set("auth", session.token);
  const isAdmin = await request(adminsUrl, { method: "GET" }).catch(() => null);
  if (isAdmin !== true) throw Object.assign(new Error("NOT_ADMIN"), { code: "NOT_ADMIN" });
  adminSession = session;
  return { email: session.email, uid: session.uid };
}

export function signOutAdmin() {
  adminSession = null;
}

export async function loadAllWishes() {
  const token = await getAdminToken();
  return normalizeWishes(await request(dbUrl([], { auth: token }), { method: "GET" }));
}

export async function setWishHidden(id, hidden) {
  const token = await getAdminToken();
  await request(dbUrl([id], { auth: token }), { method: "PATCH", body: JSON.stringify({ hidden: Boolean(hidden) }) });
}

export async function deleteWish(id) {
  const token = await getAdminToken();
  await request(dbUrl([id], { auth: token }), { method: "DELETE" });
}
