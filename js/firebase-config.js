/**
 * Cấu hình Firebase web của đơn này (lấy trong Firebase Console → Project settings → Your apps).
 * apiKey của ứng dụng web là mã định danh công khai, không phải khóa bí mật.
 * KHÔNG đặt mật khẩu admin, service account hay khóa bí mật nào vào file này.
 * Để trống apiKey/databaseURL thì thiệp vẫn chạy, chỉ phần lời chúc tạm khóa.
 */
// Project dùng chung với thiệp Graduation_1 (node khác nhau). Rules phải là bản gộp cả hai thiệp, xem FIREBASE.md.
export const firebaseConfig = {
  apiKey: "AIzaSyA11Mxyc9psGg6gayNt7RHQJ6EiDmOQ2eI",
  authDomain: "graduation-65518.firebaseapp.com",
  projectId: "graduation-65518",
  databaseURL: "https://graduation-65518-default-rtdb.asia-southeast1.firebasedatabase.app"
};

// Node riêng cho đơn này trong Realtime Database; phải khớp với database.rules.json.
export const wishConfig = {
  path: "invitations/khanhlinh-2026/wishes",
  adminsPath: "admins"
};
