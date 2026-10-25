# Thiệp mời Lễ Tốt Nghiệp – 03/11/2026

Thiệp tông hồng sang trọng kiểu thiệp in: giấy hồng phấn, chữ hồng rượu vang, điểm nhũ vàng champagne, con dấu sáp hoa ly. Bố cục một cột như tấm thiệp trên điện thoại; trên máy tính thiệp nằm giữa nền hồng.

Mở thiệp bằng **phong bì niêm con dấu sáp chữ L**:

1. Khách chạm con dấu: dấu bật ra, ánh nhũ vàng bung, nắp phong bì lật lên, nhạc bắt đầu phát.
2. Lá thư "Thân mời [tên khách] tới dự lễ tốt nghiệp của …" rút ra khỏi phong bì, hoa ly và ngọc trai bung ra, ảnh polaroid trượt vào.
3. Thư dừng cho khách đọc (khoảng 4 giây), khách chạm bất kỳ đâu thì vào thiệp ngay.

Máy bật "giảm chuyển động" thì thiệp mở ngay, không có hiệu ứng. Mốc thời gian ở đầu `js/opening.js`, độ trễ từng bước ở phần MÀN MỞ THIỆP trong `css/style.css`.

Khi cuộn: mỗi khối có kiểu hiện riêng (trượt, phóng to, khối ngày lật, lá thư mở như giấy gấp, ảnh rút lên khỏi phong bì) và **chạy lại theo hướng cuộn**. Album: mọi ảnh cùng khung 4:5, 2 cột, ảnh zoom ra vào chậm, cứ khoảng 3,6 giây hai ảnh lật đổi chỗ (chỉ chạy khi album đang trên màn hình; chỉnh nhịp ở `SHUFFLE_EVERY` trong `js/gallery.js`). Code ở `js/scroll-effects.js`; đổi kiểu hiện của một khối bằng thuộc tính `data-anim` trong `index.html` (`rise`, `left`, `right`, `zoom`, `flip`, `unfold`, `pop`).

Viết bằng HTML/CSS/JS thuần, không cần build.

- Nội dung lấy từ `invitation.json`.
- Lời chúc lưu ở Firebase Realtime Database (qua REST).
- Trang quản trị là `admin.html`.

## Thứ tự các phần

1. Mở thiệp (phong bì → lá thư có tên khách → polaroid)
2. Đầu thiệp: "Trân trọng kính mời [tên khách]" + bộ ảnh ghép (ảnh rút từ phong bì, polaroid, khung tên viền ren, tem ngày, Save the Date, địa điểm)
3. Thông tin lễ: ngành, trường, thứ, ngày tháng năm, giờ, nơi tổ chức, nút Chỉ đường
4. Đôi lời gửi bạn: lá thư "Gửi [tên khách]," ký tên người tốt nghiệp
5. Đếm ngược trên nền ảnh trường (trục dọc như dòng thời gian)
6. Album
7. Sổ lưu bút: phong bì hai ảnh, form và các lời chúc
8. Thank you

## Sửa nội dung → chỉ sửa `invitation.json`

| Trường | Ý nghĩa | Để trống thì |
|---|---|---|
| `graduateName` | Họ tên người tốt nghiệp | Hiện "Tân cử nhân" |
| `shortName` | Tên gọi ngắn (ví dụ "Khánh Linh"). Thiệp hiện tên này ở mọi chỗ: lá thư trong phong bì, khung tên, chữ ký, nút "Gửi cho …", lời cảm ơn | Dùng họ tên đầy đủ |
| `major`, `university` | Ngành, trường (hai cột ở phần Thông tin lễ) | Ẩn cột đó |
| `date` | Ngày lễ, dạng `YYYY-MM-DD` | Ẩn khối ngày và phần Đếm ngược |
| `time` | Giờ lễ `HH:MM` (giờ Việt Nam) | Đếm ngược chỉ theo ngày, không hiện giờ |
| `venue`, `address`, `mapUrl` | Nơi tổ chức, địa chỉ, link Google Maps (`https://…`) | Ẩn phần Địa điểm |
| `message` | Nội dung lá thư "Đôi lời gửi bạn". Dùng `\n\n` để tách đoạn. | Ẩn cả phần thư |
| `siteUrl` | Link chính thức của thiệp (trang admin dùng làm gốc khi tạo link) | – |
| `coverImage`, `invitationImage` | Ảnh rút ra từ phong bì và ảnh polaroid ở bộ ảnh ghép đầu thiệp | Giữ ảnh mặc định trong HTML |
| `closingImage`, `polaroidImage` | Hai ảnh trong phong bì ở Sổ lưu bút; `polaroidImage` cũng là ảnh polaroid ở màn mở thiệp | Giữ ảnh mặc định trong HTML |
| `panelImage` | Ảnh lớn đứng yên bên trái khi xem trên máy tính (màn hình từ 1200px) | Giữ ảnh mặc định trong HTML |
| `countdownBackground` | Ảnh nền tràn khung của phần Đếm ngược (đang là ảnh ngồi cầu thang) | Giữ ảnh mặc định trong HTML |
| `…Focus` (vd. `coverImageFocus`) | Điểm lấy nét khi ảnh bị cắt vừa khung, dạng `"ngang% dọc%"`. Ví dụ `"50% 10%"` là giữa, sát phía trên. Ảnh bị mất đầu thì giảm số dọc, bị lệch người thì chỉnh số ngang | Lấy nét `50% 22%` |
| `galleryImages` | Danh sách ảnh album (tối đa 12) | Ẩn album |
| `audioUrl` | File nhạc trong `assets/audio/` | Ẩn nút nhạc |

Ảnh và nhạc đặt vào `assets/images/` hoặc `assets/audio/`, rồi ghi đường dẫn vào `invitation.json`.

**Đổi màu hoặc font:** chỉ sửa khối `:root` ở đầu `css/style.css`.

**Ảnh trang trí đã tách nền** (trong `assets/decor/`): `seal-l.webp` (con dấu sáp chữ L: nút mở thiệp và các con dấu trên phong bì), `lily-pink.webp` (bông ly hồng: nền màn mở thiệp, góc phải màn mở, cạnh khung tên), `swan-bow.webp` (thiên nga thắt nơ: góc trái màn mở và phần Thank you).

**Khi đổi ngày lễ,** cập nhật thêm các thẻ `<title>` và `og:*` trong `index.html` (tiêu đề khi gửi link đang ghi tên gọi "Khánh Linh"), Facebook và Zalo đọc trực tiếp HTML chứ không đọc `invitation.json`. Ảnh hiện kèm khi gửi link là `assets/images/og-staircase.jpg` (1200×630, chỉ là ảnh chụp, không có chữ nên không cần làm lại khi đổi ngày).

## Link mời riêng cho từng khách

- Dạng link: `…/khanhlinh?name=Th%E1%BA%A7y%20Minh`. Thiệp sẽ hiện "Thân mời **Thầy Minh**" trên lá thư và "Trân trọng kính mời **Thầy Minh**" ở đầu thiệp.
- Link cũ dạng `?guest=` vẫn chạy. Nếu link có cả hai tham số thì `name` được ưu tiên.
- Link không có tên thì thiệp hiện "Quý khách".
- Tên được làm sạch trước khi hiện: bỏ ký tự điều khiển, gộp khoảng trắng, tối đa 80 ký tự. Tên luôn hiện dưới dạng chữ thường, không chạy HTML hay script.
- Cách tạo nhanh: mở `admin.html`, dán danh sách mỗi dòng một người, bấm **Tạo link**. Sau đó **Sao chép** từng link, hoặc **Sao chép tất cả**, hoặc **Tải CSV**.
- Thiệp không có link nào trỏ tới trang admin. Trang admin gắn `noindex`. Hãy tự lưu địa chỉ `…/admin.html` để dùng.

## Chạy thử trên máy

Mở terminal tại thư mục này rồi chạy:

```bash
python -m http.server 8000
```

- Thiệp: <http://localhost:8000/index.html?name=Th%E1%BA%A7y%20%C3%B4ng%20n%E1%BB%99i>
- Admin: <http://localhost:8000/admin.html>

Server này không chạy rewrite `/khanhlinh`, nên khi chạy trên máy hãy dùng `index.html`. Trang admin mở từ localhost sẽ tự tạo link thử dạng `localhost:8000/index.html?name=…`. Link này chỉ mở được trên máy bạn, không gửi cho khách.

## Firebase (lời chúc + admin)

Làm theo **FIREBASE.md**. Chưa cấu hình thì thiệp vẫn chạy, chỉ phần lời chúc tạm khóa.

## Deploy (Cloudflare Pages, đưa lên trực tiếp từ máy)

Link gửi khách: **`https://taz-khanhlinh.pages.dev/khanhlinh`**. Link này đã được dùng trong `og:url`, `og:image`, `canonical` (`index.html`) và `siteUrl` (`invitation.json`).

- Code lưu ở repo GitHub riêng (Private): `NguyenVanSon14/taz-khanhlinh`. **GitHub chỉ để lưu code**, đẩy lên GitHub không làm thiệp trên mạng thay đổi.
- Thiệp chạy trên Cloudflare **Pages** (project `taz-khanhlinh`, kiểu *Direct Upload*), đưa lên bằng lệnh `wrangler pages deploy`.
- Dùng **Pages** chứ không dùng Workers, vì link Workers luôn kèm tên tài khoản (`….be-nguyenvanson.workers.dev`). Giao diện mới của Cloudflare và lệnh `wrangler pages project create` hay tự chuyển sang Workers; project này đã được tạo đúng kiểu Pages nên các lần deploy sau không bị chuyển nữa.

Cấu hình sẵn trong thư mục:

- `_redirects`: `/khanhlinh` mở trang thiệp (rewrite về `/`, không dùng `/index.html` vì Pages sẽ đổi hướng mất đường dẫn); `/khanhlinh/…` trỏ về đúng CSS/JS/ảnh.
- `_headers`: gắn `noindex` cho trang admin, tắt cache `invitation.json` để sửa nội dung có hiệu lực ngay, và đặt cache cho ảnh share.
- `.gitignore`: không đẩy file video `.mp4` gốc. Cloudflare Pages không nhận file lớn hơn 25 MB; thiệp chỉ dùng file `.m4a` đã tách sẵn.

### Cập nhật thiệp sau khi sửa nội dung, ảnh, nhạc

Chỉ đưa lên các file của trang (không đưa README, FIREBASE.md, rules, file `.mp4` gốc). Chạy trong PowerShell ở thư mục thiệp:

```powershell
$out = Join-Path $env:TEMP "taz-khanhlinh-dist"
Remove-Item $out -Recurse -Force -ErrorAction SilentlyContinue
git ls-files | Where-Object { $_ -notmatch '^(\.gitignore|README\.md|FIREBASE\.md|database\.rules\.json)$' } | ForEach-Object {
  New-Item -ItemType Directory -Force (Split-Path "$out\$_") | Out-Null; Copy-Item $_ "$out\$_"
}
npx wrangler pages deploy $out --project-name taz-khanhlinh --branch main --commit-dirty=true
```

Lần đầu trên máy mới thì chạy `npx wrangler login` trước (trình duyệt mở ra, bấm **Allow**). Lệnh chỉ lấy các file đã `git add`, nên nhớ commit file mới trước khi deploy.

### Sau khi deploy

1. Mở <https://taz-khanhlinh.pages.dev/admin>, tạo link cho từng khách rồi gửi đi.
2. Dán link thiệp vào <https://developers.facebook.com/tools/debug/> và bấm **Scrape Again** để Messenger hiện ảnh share mới.

**Nếu đổi tên project** (link `….pages.dev` khác), phải sửa link ở cả 2 chỗ, `index.html` (các thẻ meta) và `invitation.json` (`siteUrl`), rồi deploy lại.

**Lưu ý:** Pages đưa lên mọi file có trong repo, nên README, FIREBASE.md và `database.rules.json` cũng xem được qua link. Các file này không chứa mật khẩu hay khóa bí mật, nên không ảnh hưởng an toàn.

## Cấu trúc

```
index.html, admin.html, invitation.json, database.rules.json
css/style.css        giao diện thiệp (biến màu/font ở đầu file)
css/admin.css        giao diện trang admin
js/main.js           khởi động thiệp
js/invitation-data.js  đọc + làm sạch invitation.json
js/guest-name.js     đọc ?name= / ?guest=, hiển thị tên khách
js/opening.js        màn tháo nơ + thẻ tên + nhạc
js/sparkles.js       ánh nhũ vàng bung từ con dấu + kim tuyến rơi khi vào thiệp
js/scroll-effects.js hiệu ứng khi cuộn + parallax
js/event-details.js  ngày, lịch, đếm ngược, địa điểm
js/gallery.js        album + xem ảnh lớn
js/wishes.js         gửi + hiện lời chúc trên thiệp
js/wish-service.js   gọi Firebase (đọc/ghi/ẩn/xóa, đăng nhập)
js/firebase-config.js  cấu hình Firebase
js/admin.js          khởi động trang admin + đăng nhập
js/guest-links.js    tạo link hàng loạt, sao chép, CSV
js/wish-manager.js   quản lý lời chúc trong admin
js/csv.js            xuất CSV (UTF-8, mở đúng tiếng Việt trong Excel)
assets/images/       ảnh người tốt nghiệp + og-staircase.jpg (ảnh hiện kèm link)
assets/decor/        hoa ly, thiên nga, nơ, khung ngọc trai, họa tiết;
                     lily-bloom.svg + blossom.svg cho hiệu ứng hoa nổ (SVG)
assets/audio/        it-aint-me.m4a (1,3 MB, 3:35) – Kygo & Selena Gomez "It Ain't Me", lấy từ file .mp4 gốc,
                     bỏ 6 giây im lặng cuối, không nén lại; file .mp4 gốc giữ trên máy, không đẩy lên (.gitignore)
```

Trang thiệp không tải `admin.js`, `guest-links.js`, `wish-manager.js` hay `csv.js`.

## Nhân bản cho đơn sau

1. Sao chép cả thư mục, đổi tên.
2. Xóa ảnh trong `assets/images/` và nhạc trong `assets/audio/`.
3. Thay toàn bộ dữ liệu trong `invitation.json`.
4. Đổi mã đơn `khanhlinh-2026` ở **cả hai** chỗ: `js/firebase-config.js` (`path`) và `database.rules.json`.
5. Đổi slug `khanhlinh` và tên dự án ở các chỗ sau:
   - `_redirects`;
   - `admin.js` (link dự phòng);
   - `siteUrl` trong `invitation.json`;
   - các thẻ meta trong `index.html`.
6. Tạo repo GitHub mới và một dự án Cloudflare Pages mới theo tên mới.
7. Đổi `GUEST_SESSION_KEY` trong `js/wish-service.js`.
8. Làm ảnh xem trước 1200×630 mới (đặt tên file mới để Zalo/Facebook không giữ ảnh cũ) và sửa đường dẫn trong `index.html`, `_headers`.
9. Đổi màu trong `:root` và thay lại họa tiết cho khác thiệp cũ.
