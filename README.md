# HandVision ASL Alphabet (A–Z)

Ứng dụng AI nhận diện 26 chữ cái tiếng Anh (ASL Fingerspelling) theo thời gian thực qua webcam với tốc độ FPS cao.

## Tính năng nổi bật
1. **Nhận diện 26 chữ cái A–Z thời gian thực:** Phân tích 21 điểm khớp xương bàn tay bằng Google MediaPipe Hands (`modelComplexity: 0`).
2. **Tự động ghép từ (Word Builder) & Đọc phát âm:** Giữ yên ký hiệu bàn tay 1.2 giây để tự động nhập chữ cái vào ô ghép từ, hỗ trợ đọc thành tiếng tiếng Anh (`Text-to-Speech`).
3. **Dạy AI mẫu tay riêng (Custom KNN Trainer):** Cho phép lưu mẫu góc tay của chính bạn cho từng chữ cái A–Z, lưu tự động vào trình duyệt và xuất/nhập file `.json`.
4. **Bảng tra cứu trực quan:** Tích hợp sẵn hướng dẫn cách giơ tay cho toàn bộ 26 chữ cái A–Z.

## Cách chạy trên VS Code
1. Giải nén file ZIP và mở thư mục `HandVision-ASL-Alphabet` bằng **VS Code**.
2. Cài extension **Live Server** (nếu chưa có).
3. Chuột phải vào file `index.html` -> chọn **Open with Live Server**.
