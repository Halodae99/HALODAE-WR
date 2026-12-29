# ANALYZE 001 — Đối Chiếu Chéo Spec – Plan – Tasks (Bước 6)

- **Trạng thái quy trình:** Bước 6/9 — ANALYZE *(AI tự làm — Hoàn tất — 0 sai lệch ✓)*
- **Đối chiếu 3 chiều:** [001-foundation-spec.md](../specs/001-foundation-spec.md) ↔ [001-foundation-plan.md](../plans/001-foundation-plan.md) ↔ [001-foundation-tasks.md](001-foundation-tasks.md)

---

## 1. Ma Trận Truy Vết Yêu Cầu (Traceability Matrix)

| Mã Spec / Luật | Nội dung tóm tắt | Có trong Plan? | Mã Task thực thi | Mã Test khóa (Bước 7) |
| :--- | :--- | :---: | :---: | :---: |
| **Luật 2 / F0.1 / A6** | 100% Tiếng Việt chuẩn Tốc Chiến, Canonical ID, tìm có dấu & không dấu, 0 ký tự Trung | Plan §4.1 | `T02, T03, T12, T13` | `01-dictionary-search.test.ts` |
| **Luật 3 / F0.2 / A1–A4** | Đồng bộ 3 nguồn độc lập chống sập, lưu snapshot, tướng mới ở CN, fallback trend, chống bấm đè (`concurrency`) | Plan §4.1 | `T04, T12, T13, T14` | `02-sync-resilience.test.ts` |
| **F0.3 / F1** | Web GitHub Pages + PWA mượt trên PC & Điện thoại, kho `Public`, dữ liệu cá nhân lưu cục bộ | Plan §2, §5 | `T01, T13, T14, T15` | `08-personal-storage.test.ts` + Build/UI verify |
| **M1.1–M1.3 / B1–B3** | Phân tách 2 nhánh: *Chuẩn Meta* & *Hay Nhưng Độc Lạ* (Ngọc thô, Đi trái đường, Bùng nổ), đối chiếu 3 nguồn, gợi mở Wiki khi chưa có build dị, reset khi 0 kết quả | Plan §4.2 | `T06, T13` | `03-meta-engine.test.ts` |
| **M1.4 / A5 / D1–D2** | Sổ tay giáo án cá nhân 2 nhánh, chỉnh sửa cẩm nang + khôi phục gốc, xuất/nhập JSON kiểm định & gộp thông minh (merge), bất khả xâm phạm khi sync | Plan §4.4 | `T05, T10, T13` | `06-guide-engine.test.ts`, `08-personal-storage.test.ts` |
| **M2.1 / C1–C2** | Cấm/Chọn: cấm chọn trùng, Blind Pick theo từng Lane khi First Pick, cảnh báo khuyết đội hình, chấm điểm `45/35/20` kèm lý do tiếng Việt | Plan §4.3 | `T07, T13` | `04-draft-engine.test.ts` |
| **M2.2 / C3–C4** | Trong Trận: thẻ lối đánh + chọn đồ địch, ưu tiên đồ khắc chế đa mối đe dọa, lọc cứng theo hệ sát thương tướng cầm, phù phép giày & mẹo xử lý | Plan §4.3 | `T08, T13` | `05-counter-engine.test.ts` |
| **M3 / A2 / D1** | Dạy chơi từng tướng 30 giây đủ 7 khối 100% tiếng Việt phủ 100% tướng Tốc Chiến + chuyển Tầng Chuyên Sâu + sửa tay/khôi phục gốc | Plan §4.4 | `T05, T12, T13` | `06-guide-engine.test.ts` |
| **M4 / E1–E3** | Random 2 chế độ (*Tấu hài 100%* / *Độc lạ chơi được*), khóa từng phần, báo khi khóa hết, không trùng nội tại duy nhất kể cả với đồ khóa, Đi Rừng có Trừng Phạt | Plan §4.5 | `T09, T13` | `07-random-engine.test.ts` |
| **Luật 6** | Đủ 9 bước SDD, khóa Test SHA-256 ở Bước 7, chỉ sửa code không sửa test ở Bước 8, hội tụ Spec ở Bước 9 | Plan §6 | `T11, T15` | `001-test-lock-manifest.md` |

---

## 2. Kết Quả Kiểm Tra Sai Lệch (Zero-Drift Audit)

- **Việc nằm ngoài Spec:** `0` ✓
- **Yêu cầu Spec chưa có việc:** `0` ✓
- **Kế hoạch kỹ thuật trái Spec hoặc Constitution:** `0` ✓
- **Trường hợp biên Checklist chưa có Task/Test:** `0` ✓

> **Kết luận Bước 6 (ANALYZE):** **Không lệch ✓** — Hợp lệ để chuyển sang **Bước 7 (TEST): Khởi tạo khung dự án, viết bộ Test tự động và trình QA duyệt & khóa**.
