# Spec 033 — Nâng Cấp Toàn Bộ Ranked Tools Đạt 100% WR-Meta PRO

## Yêu cầu bắt buộc
- **C33.1 — Engine & UI Dự Đoán Kèo 5v5 PRO (`analyzeDraftProReport` + `MatchupPredictionView`):**
  - Chấm điểm chuẩn hóa 0–100 + nhãn `ĐỘI CHIẾM ƯU THẾ` + 5 thanh trụ cột + đủ **5 khối phân tích chi tiết**:
    1. `HỒ SƠ BẬC` (`tierProfile`: S+/S/A/B mỗi đội)
    2. `ĐỘ PHỦ 5 ĐƯỜNG` (`roleCoverage`: Baron/Rừng/Giữa/Rồng/Hỗ Trợ)
    3. `TÍN HIỆU KHẮC CHẾ` (`counterSignals`: từng cặp chéo 2 đội kèm `CỰC MẠNH / LỚN`)
    4. `TÍN HIỆU CỘNG HƯỞNG` (`synergySignals`: từng cặp đồng minh `LÝ TƯỞNG / MẠNH`)
    5. `ĐẶC ĐIỂM ĐỘI HÌNH` (`draftTraitSignals`: 8 tiêu chí chiến thuật).
- **C33.2 — Bảng Xếp Hạng `COMPARE` 2 Cột (`MetaLabPage.tsx`):**
  - Nút bật `COMPARE`, chọn kỳ `7 / 14 / 30 ngày`, lọc `Biến Động (Tất cả / Tăng / Giảm / Ổn Định / Mới)`, 2 cột `HIỆN TẠI` vs `TRƯỚC ĐÓ`, huy hiệu `+N / -N / MỚI` trên thẻ tướng, tooltip di chuột hiển thị `WR / PR / BR / TREND`.
- **C33.3 — Biến Động Bậc `7 / 14 / 30 Ngày` & Hộp Chi Tiết (`MetaShiftView`):**
  - Chọn kỳ `7 / 14 / 30 ngày` tính trên `wrmeta-history-30d.json` thật + bấm từng dòng mở hộp chi tiết (`Bậc cũ → mới`, `Hạng #cũ → #mới`, `WR / PR / BR / TREND`, nút mở hướng dẫn).
- **C33.4 — Dữ liệu mới nhất `02/01/2027` (`wrmeta-ranked.json` & `wrmeta-history-30d.json`).**
