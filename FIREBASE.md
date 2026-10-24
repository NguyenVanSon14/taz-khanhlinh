# Cài Firebase cho thiệp (lời chúc + trang quản trị)

Thiệp dùng **Firebase Realtime Database** qua REST, không cần cài SDK.

- **Khách** đăng nhập ẩn danh (Anonymous) để gửi lời chúc.
- **Admin** đăng nhập bằng Email/Password trên `admin.html`.
- Một tài khoản có phải admin hay không là do node `admins` trong database quyết định, không phải do trình duyệt.

Node dữ liệu riêng của đơn này: `invitations/khanhlinh-2026/wishes`.

> Chưa làm các bước dưới đây thì thiệp vẫn mở bình thường. Chỉ phần lời chúc hiện dòng "Sổ lưu bút đang được chuẩn bị".

---

## Bước 1 – Tạo (hoặc chọn) project

1. Vào <https://console.firebase.google.com> → **Add project** (hoặc chọn project có sẵn).
2. Ở trang chủ project bấm biểu tượng **Web `</>`** để thêm ứng dụng web. Đặt tên tùy ý, **không** cần bật Hosting.
3. Firebase hiện một đoạn `firebaseConfig`. Giữ lại các giá trị `apiKey`, `authDomain`, `projectId`.

## Bước 2 – Tạo Realtime Database

1. Menu trái: **Build → Realtime Database → Create Database**.
2. Chọn vùng **Singapore (asia-southeast1)**. Chọn **Start in locked mode**.
3. Sao chép địa chỉ database ở đầu trang, dạng `https://<tên>-default-rtdb.asia-southeast1.firebasedatabase.app`.

## Bước 3 – Điền cấu hình vào `js/firebase-config.js`

```js
export const firebaseConfig = {
  apiKey: "AIza…",                 // từ Bước 1
  authDomain: "<project>.firebaseapp.com",
  projectId: "<project>",
  databaseURL: "https://<tên>-default-rtdb.asia-southeast1.firebasedatabase.app"
};
```

`apiKey` của ứng dụng web là mã công khai, đặt trong code được. **Tuyệt đối không** ghi mật khẩu admin vào bất kỳ file nào.

## Bước 4 – Bật đăng nhập

**Build → Authentication → Get started → Sign-in method**:

1. Bật **Anonymous** → Save. Khách cần cái này để gửi lời chúc.
2. Bật **Email/Password** (chỉ công tắc đầu, không cần "Email link") → Save.

## Bước 5 – Tạo tài khoản admin và lấy UID

1. **Authentication → Users → Add user**.
2. Nhập email và một mật khẩu mạnh (tự giữ, không gửi qua chat) → **Add user**.
3. Trong danh sách Users, sao chép cột **User UID** của tài khoản vừa tạo (chuỗi kiểu `Xy12Ab…`).

## Bước 6 – Thêm UID vào node `admins`

1. **Realtime Database → Data**.
2. Di chuột vào dòng gốc (tên database) → bấm **+**.
3. **Key:** `admins` → bấm **+** bên cạnh để thêm con:
   - **Key:** dán UID ở Bước 5
   - **Value:** `true`. Phải là boolean, **không** gõ có dấu ngoặc kép.
4. Bấm **Add**. Kết quả:

```
admins
  └─ Xy12Ab… : true
```

Muốn thêm admin thứ hai thì lặp lại Bước 5–6. Muốn thu hồi quyền thì xóa dòng UID đó.

## Bước 7 – Dán rules và Publish

1. **Realtime Database → Rules**.
2. Xóa nội dung cũ, dán **toàn bộ** nội dung file `database.rules.json` → bấm **Publish**.

> ✅ **Đơn này đang dùng chung project `graduation-65518` với Graduation_1.** Vì vậy **không** dán file `database.rules.json` ở đây, mà dán file gộp `D:\Taz_thiep\firebase-graduation-65518.rules.json` (gồm cả `graduation-2026`, `khanhlinh-2026` và `admins`). Lần sau thêm thiệp mới vào project này thì cũng gộp tiếp vào file đó.
>
> ⚠️ Rules áp dụng cho **cả project**. Nếu project này đang dùng chung cho thiệp khác (ví dụ Graduation_1 với `invitations/graduation-2026`), đừng dán đè. Hãy gộp: giữ khối của thiệp cũ và thêm khối `"khanhlinh-2026": { … }` bên trong `"invitations"`, cùng khối `"admins"`. Cách đơn giản nhất là dùng project Firebase riêng cho đơn này.

Rules này đảm bảo:

| Ai | Được làm gì |
|---|---|
| Khách (ẩn danh) | Chỉ **tạo** lời chúc của mình: tên 1–100 ký tự, lời chúc 3–1000 ký tự, `hidden` phải là `false`, không thêm trường lạ. Chỉ đọc được lời chúc **chưa ẩn**. Không sửa, không xóa. |
| Admin (UID có trong `admins`) | Đọc tất cả, đổi `hidden` (ẩn/hiện), xóa. Không sửa nội dung lời chúc của khách. |
| Không đăng nhập | Không đọc, không ghi gì. |
| Bất kỳ ai từ trình duyệt | Không ghi được vào `admins`. |

## Bước 8 – Thử

1. Mở thiệp → cuộn tới **Sổ lưu bút** → gửi một lời chúc thử.
2. Mở `admin.html` → đăng nhập bằng tài khoản admin → thấy lời chúc vừa gửi → thử **Ẩn**. Tải lại thiệp: lời chúc biến mất. Bấm **Hiện lại** thì lời chúc quay lại. Thử **Xóa**.
3. Thử đăng nhập sai mật khẩu: trang sẽ báo lỗi và không vào được.

## Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Thiệp báo "Chưa tải được lời chúc" | Kiểm tra `databaseURL`, đã Publish rules chưa, đã bật Anonymous chưa. |
| Admin báo "Tài khoản này không có quyền quản trị" | UID trong `admins` sai, hoặc value đang là chuỗi `"true"` thay vì boolean `true`. |
| Admin báo "Đăng nhập sai quá nhiều lần" | Firebase tạm khóa. Đợi vài phút rồi thử lại. |
| Lỗi "Index not defined" | Rules thiếu dòng `".indexOn"`. Dán lại đúng file `database.rules.json`. |
