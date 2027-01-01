# Analyze 027 — Kiểm Tra An Toàn Chống Lặp Đôi Icon & Tương Thích 36 Test Lock

## 1. Phân tích tránh khớp sai / lặp icon
- **Tránh khớp sai chữ cái thường tiếng Việt (`e`, `q`, `p`...):** Tầng không phân biệt hoa/thường CHỈ khớp chuỗi từ có nghĩa dài (`nameEn >= 4`, `nameVi >= 4`, `Nội tại`, `Chiêu cuối`, `Tuyệt kỹ`, `Chiêu 1`, `Chiêu 2`, `Chiêu 3`, tên sau dấu `:` dài >= 5 như `Tibbers`). Tầng phím đơn `(P/Q/W/E/R[123]?)` và phím đứng độc lập `P/Q/W/E/R[123]?` giữ chặt phân biệt chữ IN HOA (`gu`).
- **Chống lặp đôi icon (`[Icon][P] [Icon][P]`):** Gộp mẫu khớp theo độ dài giảm dần:
  - `(?:Nội tại\s*)?\(P\)(?:\s*<nameVi>)?` khớp toàn cụm `"Nội tại (P) Vũ Điệu Kiếm Sư"` thành **đúng 1 chip `[Icon P][P]` + chữ `"Nội tại Vũ Điệu Kiếm Sư"`**!
  - `(?:Chiêu cuối\s*|Tuyệt kỹ\s*)?\(R[123]?\)(?:\s*<nameVi>)?` khớp toàn cụm `"Chiêu Cuối (R) Phi Hồ"` thành **đúng 1 chip `[Icon R][R]` + chữ `"Chiêu Cuối Phi Hồ"`**!
  - Tương tự cho `Chiêu 1/2/3`, `(Q/W/E) <nameVi>`, `Nội tại <nameVi>`!
- **Bảo toàn 36/36 test lock (`tests/01..40`):** Không thay đổi prop bắt buộc nào, giữ nguyên xuất khẩu `InlineSkillText` & `RichSkillText` và `InlineEntityText` trong `ChampionWrMetaBuildSection.tsx`.
