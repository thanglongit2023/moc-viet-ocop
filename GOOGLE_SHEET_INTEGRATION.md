# Hướng dẫn cấu hình Google Sheets & Google Apps Script để nhận đơn hàng

Tài liệu này hướng dẫn cách kết nối form "Đặt hàng nhanh" trên website của bạn tới một Google Sheet bằng Google Apps Script để lưu trữ thông tin khách hàng tự động khi họ gửi đơn.

---

## Bước 1: Tạo Google Sheet mới
1. Truy cập [Google Sheets](https://sheets.google.com/) và tạo một bảng tính trống mới.
2. Đặt tên cho bảng tính (ví dụ: `Danh Sách Đơn Hàng Mộc Việt`).
3. Đặt tiêu đề cho các cột ở hàng đầu tiên (Hàng 1) như sau:
   - Cột A: `Thời gian đặt`
   - Cột B: `Họ và tên`
   - Cột C: `Số điện thoại`
   - Cột D: `Địa chỉ nhận hàng`
   - Cột E: `Sản phẩm chọn`

---

## Bước 2: Tạo Apps Script kết nối
1. Trên thanh công cụ của Google Sheet, nhấn chọn **Tiện ích mở rộng (Extensions)** > **Apps Script**.
2. Xóa toàn bộ mã mặc định có sẵn trong khung soạn thảo.
3. Dán đoạn mã JavaScript dưới đây vào:

```javascript
function doPost(e) {
  try {
    // 1. Nhận dữ liệu thô gửi đến từ website (dạng chuỗi JSON)
    var jsonString = e.postData.contents;
    var data = JSON.parse(jsonString);
    
    // 2. Mở bảng tính hiện tại
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    var orderDate = new Date();
    
    // 3. Ghi dữ liệu vào hàng mới (phù hợp với các cột A, B, C, D, E đã thiết lập)
    sheet.appendRow([
      orderDate,      // Thời gian đặt hàng
      data.name,     // Họ tên khách hàng
      "'" + data.phone, // Số điện thoại (thêm dấu nháy để tránh mất số 0 đầu)
      data.address,  // Địa chỉ giao hàng
      data.product   // Tên sản phẩm đặt mua
    ]);
    
    // 4. Gửi email thông báo tự động cho chủ cửa hàng
    // Mặc định gửi về email của bạn (email tạo script).
    // Có thể đổi thành email nhận cụ thể, ví dụ: var recipientEmail = "chu-cua-hang@gmail.com";
    var recipientEmail = Session.getActiveUser().getEmail(); 
    var subject = "[Mộc Việt OCOP] Đơn hàng mới từ " + data.name;
    
    // Định dạng nội dung email bằng giao diện HTML chuyên nghiệp
    var htmlBody = 
      "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #ebdbbe; border-radius: 12px; overflow: hidden;'>" +
        "<div style='background-color: #38602b; color: white; padding: 20px; text-align: center;'>" +
          "<h2 style='margin: 0; font-size: 20px;'>MỘC VIỆT FOOD - ĐƠN HÀNG MỚI</h2>" +
        "</div>" +
        "<div style='padding: 24px; background-color: #fdfaf3; color: #1b1612;'>" +
          "<p style='font-size: 15px; margin-top: 0;'>Chào bạn, hệ thống vừa ghi nhận một đơn hàng mới từ website với chi tiết như sau:</p>" +
          "<table style='width: 100%; border-collapse: collapse; margin-top: 15px;'>" +
            "<tr>" +
              "<td style='padding: 10px; border-bottom: 1px solid #ebdbbe; font-weight: bold; width: 35%;'>Khách hàng:</td>" +
              "<td style='padding: 10px; border-bottom: 1px solid #ebdbbe;'>" + data.name + "</td>" +
            "</tr>" +
            "<tr>" +
              "<td style='padding: 10px; border-bottom: 1px solid #ebdbbe; font-weight: bold;'>Số điện thoại:</td>" +
              "<td style='padding: 10px; border-bottom: 1px solid #ebdbbe;'><a href='tel:" + data.phone + "' style='color: #bc6c25; font-weight: bold; text-decoration: none;'>" + data.phone + "</a></td>" +
            "</tr>" +
            "<tr>" +
              "<td style='padding: 10px; border-bottom: 1px solid #ebdbbe; font-weight: bold;'>Địa chỉ nhận:</td>" +
              "<td style='padding: 10px; border-bottom: 1px solid #ebdbbe;'>" + data.address + "</td>" +
            "</tr>" +
            "<tr>" +
              "<td style='padding: 10px; border-bottom: 1px solid #ebdbbe; font-weight: bold;'>Sản phẩm đặt:</td>" +
              "<td style='padding: 10px; border-bottom: 1px solid #ebdbbe; color: #38602b; font-weight: bold;'>" + data.product + "</td>" +
            "</tr>" +
            "<tr>" +
              "<td style='padding: 10px; font-weight: bold;'>Thời gian đặt:</td>" +
              "<td style='padding: 10px;'>" + Utilities.formatDate(orderDate, Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss") + "</td>" +
            "</tr>" +
          "</table>" +
          "<div style='margin-top: 25px; text-align: center;'>" +
            "<a href='https://sheets.google.com' style='background-color: #dda15e; color: #1b1612; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.05);'>Mở Google Sheet Quản Lý</a>" +
          "</div>" +
        "</div>" +
        "<div style='background-color: #1b1612; color: #ebdbbe; padding: 12px; text-align: center; font-size: 11px;'>" +
          "Hệ thống thông báo đơn hàng tự động Mộc Việt Food" +
        "</div>" +
      "</div>";
    
    MailApp.sendEmail({
      to: recipientEmail,
      subject: subject,
      htmlBody: htmlBody
    });
    
    // 5. Phản hồi kết quả thành công dưới dạng JSON
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "success", 
      message: "Đơn hàng đã được lưu và gửi email thông báo thành công!" 
    }))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*");
    
  } catch (error) {
    // Phản hồi lỗi nếu có vấn đề xảy ra
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "error", 
      message: error.toString() 
    }))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*");
  }
}
```

4. Nhấn nút **Lưu (Save icon)** hoặc tổ hợp phím `Ctrl + S` (`Cmd + S` trên Mac).

---

## Bước 3: Deploy ứng dụng web (Web App)
Để website có thể gửi dữ liệu tới script này, bạn cần phát hành nó dưới dạng Ứng dụng Web công khai.

1. Ở góc phải màn hình của trình chỉnh sửa Apps Script, nhấn chọn **Triển khai (Deploy)** > **Triển khai mới (New deployment)**.
2. Chọn loại cấu hình là **Ứng dụng web (Web app)** bằng cách nhấn vào biểu tượng bánh răng bên cạnh chữ "Chọn loại (Select type)".
3. Điền thông tin cấu hình:
   - **Mô tả (Description):** `API lưu đơn hàng Mộc Việt`
   - **Thực thi dưới danh nghĩa (Execute as):** Chọn **Tôi (Your email address)**
   - **Ai có quyền truy cập (Who has access):** Chọn **Bất kỳ ai (Anyone)**. *(Lưu ý: Đây là bước quan trọng để form từ website có thể gửi dữ liệu ẩn danh mà không cần đăng nhập).*
4. Nhấn **Triển khai (Deploy)**.
5. Google sẽ yêu cầu bạn cấp quyền truy cập. Nhấn chọn **Cấp quyền truy cập (Authorize access)** > Chọn tài khoản Google của bạn > Nhấn chọn **Nâng cao (Advanced)** ở góc dưới > Nhấn vào liên kết **Đi tới dự án không tiêu đề (an toàn)** / **Go to Project (unsafe)** > Nhấn chọn **Cho phép (Allow)**.
6. Sau khi triển khai thành công, màn hình sẽ hiển thị một liên kết **URL ứng dụng web (Web app URL)** (có dạng `https://script.google.com/macros/s/AKfycby.../exec`). Hãy copy URL này.

---

## Bước 4: Tích hợp vào mã nguồn website
1. Mở file [QuickOrderForm.astro](file:///Users/user/My%20Drive/_Ebook/My%20Project/OCOP/M%E1%BB%99c%20Vi%E1%BB%87t%20OCOP/src/components/QuickOrderForm.astro) trong dự án của bạn.
2. Tìm dòng khai báo thuộc tính `webhookUrl` tại đầu tệp tin:
   ```javascript
   const { 
     products = [], 
     webhookUrl = "https://script.google.com/macros/s/AKfycby-PLACEHOLDER/exec" 
   } = Astro.props;
   ```
3. Thay thế giá trị mặc định của `webhookUrl` bằng đường dẫn **URL ứng dụng web** bạn vừa copy ở Bước 3.
4. Lưu tệp tin lại và tiến hành build/deploy website của bạn.

Chúc các bạn thành công!
