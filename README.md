# LỤC Café · Đăng ký ca Tết 2027

[Mở biểu mẫu đăng ký ca làm](https://salygroupnv-ship-it.github.io/luc-tet-2027/)

Nhân viên tại ba chi nhánh chọn ca làm từ 03 đến 11/02/2027, kiểm tra lịch và gửi phiếu. Mỗi ngày có thể chọn nhiều ca, nghỉ hoặc chưa chốt.

Phiếu được gửi tới hệ thống tiếp nhận của LỤC khi nhấn **Gửi đăng ký**. Nếu mất kết nối, giữ nguyên trang và thử lại để dùng cùng mã phiếu. Khi đã nhận xác nhận, hãy liên hệ quản lý nếu cần đổi lịch.

## Cập nhật trang

Dùng Node.js 22 và npm. Sửa giao diện và nội dung trong `src/`, rồi chạy hai lệnh sau ở thư mục gốc.

```sh
npm ci
npm run build
```

Thư mục `docs/` chứa bản tĩnh cho GitHub Pages. Đưa cả mã nguồn và bản đã dựng vào cùng lần cập nhật. Máy chủ chỉ tiếp nhận yêu cầu từ địa chỉ trang được phép. Bản chạy ở địa chỉ khác có thể dùng để kiểm tra giao diện.

Thông tin giấy phép của React, React DOM, Scheduler và Lucide có ở đầu tệp `docs/app.js`.
