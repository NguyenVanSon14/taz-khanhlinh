/**
 * Cấu hình Firebase web của đơn này (lấy trong Firebase Console → Project settings → Your apps).
 * apiKey của ứng dụng web là mã định danh công khai, không phải khóa bí mật.
 * KHÔNG đặt mật khẩu admin, service account hay khóa bí mật nào vào file này.
 * Để trống apiKey/databaseURL thì thiệp vẫn chạy, chỉ phần lời chúc tạm khóa.
 */
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  databaseURL: ""
};

// Node riêng cho đơn này trong Realtime Database; phải khớp với database.rules.json.
export const wishConfig = {
  path: "invitations/khanhlinh-2026/wishes",
  adminsPath: "admins"
};
